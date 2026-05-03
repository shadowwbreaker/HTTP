from decimal import Decimal
from app.core.exchange.base import BaseExchange


class FuturesExchangeAdapter(BaseExchange):

    def __init__(self, client):
        self.client = client

    async def get_symbol_metadata(self, symbol: str):

        info = await self.client.get_futures_symbol_info(symbol)

        return {
            "tick_size": Decimal(info["tickSize"]),
            "step_size": Decimal(info["stepSize"]),
            "min_qty": Decimal(info["minQty"]),
            "min_notional": Decimal(info["minNotional"]),
        }

    async def create_order(
        self,
        symbol: str,
        side: str,
        quantity: Decimal,
        price: Decimal | None,
        order_type: str,
    ):
        return await self.client.create_futures_order(
            symbol=symbol,
            side=side,
            quantity=quantity,
            price=price,
            order_type=order_type,
        )

    async def cancel_order(self, symbol: str, order_id: str):
        return await self.client.cancel_futures_order(symbol, order_id)