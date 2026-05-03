class OrderRepository:

    def __init__(self, db):
        self.db = db

    async def save(self, order):
        self.db.add(order)
        await self.db.commit()
        await self.db.refresh(order)
        return order

    async def get(self, order_id):
        return await self.db.get(Order, order_id)