# app/core/recovery_engine.py

from sqlalchemy import select
from app.db.models.order import Order
from app.core.order_fsm import OrderState


class RecoveryEngine:

    def __init__(self, db):
        self.db = db

    async def get_unfinished_orders(self):
        stmt = select(Order).where(
            Order.status.in_(
                [
                    OrderState.CREATED.value,
                    OrderState.SENT.value,
                    OrderState.PARTIALLY_FILLED.value,
                ]
            )
        )

        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def recover(self, exchange_client):
        orders = await self.get_unfinished_orders()

        for order in orders:
            remote_status = await exchange_client.fetch_order_status(
                order.exchange_order_id
            )

            order.status = remote_status

        await self.db.flush()