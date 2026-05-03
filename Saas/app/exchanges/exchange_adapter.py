class ExchangeType:
    SPOT = "SPOT"
    FUTURES = "FUTURES"


class ExchangeAdapter:

    def __init__(self, client, exchange_type: str):
        self.client = client
        self.exchange_type = exchange_type

    async def place_order(self, **kwargs):
        if self.exchange_type == ExchangeType.SPOT:
            return await self.client.create_order(**kwargs)
        else:
            return await self.client.futures_create_order(**kwargs)

    async def get_positions(self):
        if self.exchange_type == ExchangeType.SPOT:
            return []
        else:
            return await self.client.futures_position_information()