import httpx
from typing import Optional
from app.models.exchange_account import ExchangeAccount


class ExchangeService:

    def __init__(self, exchange_account: ExchangeAccount):
        self.exchange = exchange_account.exchange_name.lower()
        self.api_key = exchange_account.api_key
        self.api_secret = exchange_account.api_secret

        if self.exchange == "binance":
            self.base_url = "https://api.binance.com"
        elif self.exchange == "bybit":
            self.base_url = "https://api.bybit.com"
        else:
            raise ValueError("Unsupported exchange")

    async def get_price(self, symbol: str) -> float:
        """
        Получить текущую цену инструмента
        """
        if self.exchange == "binance":
            url = f"{self.base_url}/api/v3/ticker/price"
            params = {"symbol": symbol}

            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=10)

            response.raise_for_status()
            data = response.json()
            return float(data["price"])

        elif self.exchange == "bybit":
            url = f"{self.base_url}/v5/market/tickers"
            params = {"category": "spot", "symbol": symbol}

            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=10)

            response.raise_for_status()
            data = response.json()

            return float(data["result"]["list"][0]["lastPrice"])

    async def validate_api_keys(self) -> bool:
        """
        Проверка валидности API ключей
        (минимальная проверка — получение баланса)
        """

        if self.exchange == "binance":
            url = f"{self.base_url}/api/v3/account"

            headers = {
                "X-MBX-APIKEY": self.api_key
            }

            async with httpx.AsyncClient() as client:
                response = await client.get(url, headers=headers)

            return response.status_code == 200

        return False
