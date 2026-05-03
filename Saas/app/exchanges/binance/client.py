import time
import hmac
import hashlib
import httpx
from urllib.parse import urlencode
from app.core.config import settings
from .exceptions import BinanceAPIException, BinanceRateLimitException


class BinanceClient:

    def __init__(self):
        self.api_key = settings.BINANCE_API_KEY
        self.api_secret = settings.BINANCE_API_SECRET.encode()
        self.base_url = settings.BINANCE_BASE_URL
        self.session = httpx.AsyncClient(timeout=15)

    # ===============================
    # SIGNATURE
    # ===============================

    def _sign(self, params: dict) -> str:
        query_string = urlencode(params)
        return hmac.new(
            self.api_secret,
            query_string.encode(),
            hashlib.sha256
        ).hexdigest()

    async def _request(self, method: str, path: str, params=None, signed=False):

        if params is None:
            params = {}

        headers = {"X-MBX-APIKEY": self.api_key}

        if signed:
            params["timestamp"] = int(time.time() * 1000)
            params["signature"] = self._sign(params)

        url = f"{self.base_url}{path}"

        response = await self.session.request(
            method,
            url,
            params=params,
            headers=headers
        )

        if response.status_code == 429:
            raise BinanceRateLimitException("Rate limit exceeded")

        if response.status_code >= 400:
            raise BinanceAPIException(
                response.status_code,
                response.text
            )

        return response.json()

    async def close(self):
        await self.session.aclose()