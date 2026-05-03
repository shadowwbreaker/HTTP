class ColdStartSync:

    def __init__(self, db, exchange):
        self.db = db
        self.exchange = exchange

    async def run(self):

        await self._sync_orders()
        await self._sync_positions()

    async def _sync_orders(self):

        open_orders = await self.exchange.get_open_orders()

        # optionally insert missing ones
        # or reconcile existing ones

    async def _sync_positions(self):

        positions = await self.exchange.get_positions()

        # restore or repair mismatches