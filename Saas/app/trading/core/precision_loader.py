class PrecisionLoader:

    def __init__(self, exchange):
        self.exchange = exchange
        self.cache = {}

    async def load(self):
        info = await self.exchange.get_exchange_info()

        for symbol in info["symbols"]:
            filters = {}
            for f in symbol["filters"]:
                if f["filterType"] == "LOT_SIZE":
                    filters["stepSize"] = f["stepSize"]
                    filters["minQty"] = f["minQty"]
                if f["filterType"] == "PRICE_FILTER":
                    filters["tickSize"] = f["tickSize"]
                if f["filterType"] == "MIN_NOTIONAL":
                    filters["minNotional"] = f["minNotional"]

            self.cache[symbol["symbol"]] = filters

    def get(self, symbol: str):
        return self.cache.get(symbol)