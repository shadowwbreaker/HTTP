from .client import BinanceClient


class BinanceREST:

    def __init__(self):
        self.client = BinanceClient()

    # ===============================
    # ORDER PLACEMENT
    # ===============================

    async def place_market_order(self, symbol: str, side: str, quantity: float):

        return await self.client._request(
            "POST",
            "/api/v3/order",
            params={
                "symbol": symbol,
                "side": side,
                "type": "MARKET",
                "quantity": quantity,
            },
            signed=True
        )

    async def place_limit_order(self, symbol: str, side: str, quantity: float, price: float):

        return await self.client._request(
            "POST",
            "/api/v3/order",
            params={
                "symbol": symbol,
                "side": side,
                "type": "LIMIT",
                "timeInForce": "GTC",
                "quantity": quantity,
                "price": price
            },
            signed=True
        )

    # ===============================
    # CANCEL ORDER
    # ===============================

    async def cancel_order(self, symbol: str, order_id: int):

        return await self.client._request(
            "DELETE",
            "/api/v3/order",
            params={
                "symbol": symbol,
                "orderId": order_id
            },
            signed=True
        )

    # ===============================
    # GET BALANCES
    # ===============================

    async def get_account_info(self):

        return await self.client._request(
            "GET",
            "/api/v3/account",
            signed=True
        )

    # ===============================
    # GET OPEN ORDERS
    # ===============================

    async def get_open_orders(self, symbol: str = None):

        params = {}
        if symbol:
            params["symbol"] = symbol

        return await self.client._request(
            "GET",
            "/api/v3/openOrders",
            params=params,
            signed=True
        )

    # ===============================
    # GET ORDER STATUS
    # ===============================

    async def get_order(self, symbol: str, order_id: int):

        return await self.client._request(
            "GET",
            "/api/v3/order",
            params={
                "symbol": symbol,
                "orderId": order_id
            },
            signed=True
        )