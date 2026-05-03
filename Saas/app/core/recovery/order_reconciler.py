from sqlalchemy import select
from app.db.models.order import Order
from app.core.order_fsm import OrderState


class OrderReconciler:

    def __init__(self, db, exchange):
        self.db = db
        self.exchange = exchange

    async def reconcile_open_orders(self):

        result = await self.db.execute(
            select(Order).where(
                Order.status.in_([
                    OrderState.SENT.value,
                    OrderState.PARTIALLY_FILLED.value,
                ])
            )
        )

        orders = result.scalars().all()

        for order in orders:

            exchange_data = await self.exchange.get_order(
                order.symbol,
                order.exchange_order_id,
            )

            if not exchange_data:
                continue

            if exchange_data["status"] == "filled":
                order.status = OrderState.FILLED.value

            elif exchange_data["status"] == "cancelled":
                order.status = OrderState.CANCELLED.value