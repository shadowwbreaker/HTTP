from core.orders.order_event_bus import order_event_bus
from core.logging import get_logger

logger = get_logger(__name__)


class OrderEventProcessor:

    async def process_order_update(self, order_data: dict):

        bot_id = order_data["bot_id"]

        status = order_data["status"]

        event = {
            "order_id": order_data["order_id"],
            "symbol": order_data["symbol"],
            "side": order_data["side"],
            "price": order_data["price"],
            "quantity": order_data["quantity"],
            "filled": order_data.get("filled", 0),
            "status": status,
            "timestamp": order_data.get("timestamp")
        }

        await order_event_bus.publish(
            bot_id,
            event
        )


order_event_processor = OrderEventProcessor()