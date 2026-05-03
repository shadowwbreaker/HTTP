# backend/core/orders/execution_handler.py

from core.logging import get_logger
from core.orders.order_engine import OrderEngine
from sqlalchemy.ext.asyncio import AsyncSession

logger = get_logger(__name__)


async def handle_execution_update(data, db: AsyncSession):

    order_id = data.get("orderId")

    fill_qty = float(data.get("lastFilledQty", 0))

    fill_price = float(data.get("lastFilledPrice", 0))

    order_engine = OrderEngine(db)

    order = await db.get("Order", order_id)

    if not order:
        logger.warning("Unknown order update")

        return

    await order_engine.update_fill(
        order,
        fill_qty,
        fill_price
    )