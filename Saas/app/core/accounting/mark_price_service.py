class MarkPriceService:

    def __init__(self, exchange):
        self.exchange = exchange

    async def get_mark_price(self, symbol: str):
        return await self.exchange.get_mark_price(symbol)