# backend/core/orders/order_engine.py

from core.orders.order_state import OrderState
from core.orders.order_transitions import is_valid_transition
from core.logging import get_logger
from models.orders import Order
from sqlalchemy.ext.asyncio import AsyncSession

logger = get_logger(__name__)


class OrderEngine:

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_order(
        self,
        user_id: int,
        bot_id: int,
        symbol: str,
        side: str,
        order_type: str,
        quantity: float,
        price: float
    ):

        order = Order(
            user_id=user_id,
            bot_id=bot_id,
            symbol=symbol,
            side=side,
            order_type=order_type,
            quantity=quantity,
            price=price,
            status=OrderState.CREATED
        )

        self.db.add(order)

        await self.db.commit()

        return order

    async def transition(self, order: Order, new_state: OrderState):

        current_state = OrderState(order.status)

        if not is_valid_transition(current_state, new_state):
            raise ValueError(
                f"Invalid transition {current_state} -> {new_state}"
            )

        order.status = new_state
        order.version += 1

        await self.db.commit()

        logger.info(
            f"Order {order.id} state {current_state} -> {new_state}"
        )

    async def update_fill(
        self,
        order: Order,
        fill_qty: float,
        fill_price: float
    ):

        total_qty = order.filled_quantity + fill_qty

        total_value = (
            order.avg_fill_price * order.filled_quantity
            + fill_price * fill_qty
        )

        order.filled_quantity = total_qty

        order.avg_fill_price = total_value / total_qty

        if total_qty < order.quantity:

            await self.transition(order, OrderState.PARTIALLY_FILLED)

        else:

            await self.transition(order, OrderState.FILLED)