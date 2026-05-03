import asyncio
import websockets
import json
import httpx
from app.core.config import settings


class BinanceWebSocket:

    def __init__(self):
        self.base_ws = settings.BINANCE_WS_BASE

    # ===============================
    # PRICE STREAM
    # ===============================

    async def price_stream(self, symbol: str, handler):

        url = f"{self.base_ws}/ws/{symbol.lower()}@ticker"

        async with websockets.connect(url) as ws:
            while True:
                msg = await ws.recv()
                data = json.loads(msg)
                await handler(data)

    # ===============================
    # ACCOUNT STREAM
    # ===============================

    async def _get_listen_key(self):

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.BINANCE_BASE_URL}/api/v3/userDataStream",
                headers={"X-MBX-APIKEY": settings.BINANCE_API_KEY}
            )
            return response.json()["listenKey"]

    async def account_stream(self, handler):

        listen_key = await self._get_listen_key()
        url = f"{self.base_ws}/ws/{listen_key}"

        async with websockets.connect(url) as ws:
            while True:
                msg = await ws.recv()
                data = json.loads(msg)
                await handler(data)