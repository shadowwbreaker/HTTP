import asyncio
import time
import hmac
import hashlib
from typing import Dict, Any
import aiohttp


BINANCE_SPOT_BASE = "https://api.binance.com"
BINANCE_FUTURES_BASE = "https://fapi.binance.com"
WS_SPOT = "wss://stream.binance.com:9443/ws"
WS_FUTURES = "wss://fstream.binance.com/ws"


class BinanceClient:

    def __init__(self, api_key: str, api_secret: str, futures: bool = False):
        self.api_key = api_key
        self.api_secret = api_secret.encode()
        self.futures = futures
        self.base_url = BINANCE_FUTURES_BASE if futures else BINANCE_SPOT_BASE
        self.session = aiohttp.ClientSession()
        self.weight_used = 0
        self.listen_key = None
        self.listen_key_last_ping = 0

    # ==========================================================
    # SIGNING
    # ==========================================================

    def _sign(self, params: Dict[str, Any]) -> str:
        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        return hmac.new(
            self.api_secret,
            query_string.encode(),
            hashlib.sha256
        ).hexdigest()

    async def _request(self, method: str, path: str, params=None, signed=False):

        params = params or {}

        if signed:
            params["timestamp"] = int(time.time() * 1000)
            params["signature"] = self._sign(params)

        headers = {"X-MBX-APIKEY": self.api_key}

        backoff = 1

        for attempt in range(5):
            async with self.session.request(
                method,
                self.base_url + path,
                params=params,
                headers=headers
            ) as resp:

                self.weight_used += int(resp.headers.get("x-mbx-used-weight", 1))

                if resp.status == 429:
                    await asyncio.sleep(backoff)
                    backoff *= 2
                    continue

                if resp.status >= 400:
                    raise Exception(await resp.text())

                return await resp.json()

        raise Exception("Max retry exceeded")

    # ==========================================================
    # REST METHODS
    # ==========================================================

    async def get_exchange_info(self):
        return await self._request("GET", "/api/v3/exchangeInfo")

    async def create_order(self, **params):
        return await self._request(
            "POST",
            "/api/v3/order",
            params=params,
            signed=True
        )

    async def cancel_order(self, **params):
        return await self._request(
            "DELETE",
            "/api/v3/order",
            params=params,
            signed=True
        )

    async def get_open_orders(self, symbol: str):
        return await self._request(
            "GET",
            "/api/v3/openOrders",
            params={"symbol": symbol},
            signed=True
        )

    async def get_account(self):
        return await self._request("GET", "/api/v3/account", signed=True)

    # ==========================================================
    # LISTEN KEY MANAGEMENT
    # ==========================================================

    async def create_listen_key(self):
        path = "/api/v3/userDataStream"
        data = await self._request("POST", path)
        self.listen_key = data["listenKey"]
        self.listen_key_last_ping = time.time()
        return self.listen_key

    async def keepalive_listen_key(self):
        if time.time() - self.listen_key_last_ping < 1800:
            return

        await self._request(
            "PUT",
            "/api/v3/userDataStream",
            params={"listenKey": self.listen_key}
        )
        self.listen_key_last_ping = time.time()

    # ==========================================================
    # WEBSOCKET
    # ==========================================================

    async def user_stream(self, handler):
        if not self.listen_key:
            await self.create_listen_key()

        ws_url = f"{WS_SPOT}/{self.listen_key}"
        while True:
            try:
                async with self.session.ws_connect(ws_url) as ws:
                    async for msg in ws:
                        await self.keepalive_listen_key()
                        if msg.type == aiohttp.WSMsgType.TEXT:
                            await handler(msg.json())
            except Exception:
                await asyncio.sleep(5)

    async def close(self):
        await self.session.close()