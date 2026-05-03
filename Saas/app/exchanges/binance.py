import ccxt
from .base import BaseExchange

class BinanceExchange(BaseExchange):

    def _init_client(self):
        params = {"apiKey": self.api_key, "secret": self.api_secret, "enableRateLimit": True}
        if self.testnet:
            params["urls"] = {
                "api": {
                    "public": "https://testnet.binance.vision/api",
                    "private": "https://testnet.binance.vision/api"
                }
            }
        return ccxt.binance(params)

    def fetch_balance(self):
        return self.client.fetch_balance()

    def fetch_ticker(self, symbol: str):
        return self.client.fetch_ticker(symbol)

    def create_order(self, symbol: str, side: str, amount: float, price: float = None):
        order_type = "market" if price is None else "limit"
        return self.client.create_order(symbol, order_type, side, amount, price)

    def fetch_open_orders(self, symbol: str):
        return self.client.fetch_open_orders(symbol)
