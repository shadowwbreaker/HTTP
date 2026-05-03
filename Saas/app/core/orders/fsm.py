from core.orders.enums import OrderStatus


ALLOWED_TRANSITIONS = {
    OrderStatus.CREATED: {
        OrderStatus.VALIDATED,
        OrderStatus.REJECTED,
    },
    OrderStatus.VALIDATED: {
        OrderStatus.SENT,
        OrderStatus.FAILED,
    },
    OrderStatus.SENT: {
        OrderStatus.PARTIALLY_FILLED,
        OrderStatus.FILLED,
        OrderStatus.CANCEL_REQUESTED,
        OrderStatus.FAILED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.PARTIALLY_FILLED: {
        OrderStatus.PARTIALLY_FILLED,
        OrderStatus.FILLED,
        OrderStatus.CANCEL_REQUESTED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.CANCEL_REQUESTED: {
        OrderStatus.CANCELLED,
    },
}


class OrderFSM:

    @staticmethod
    def can_transition(current: OrderStatus, new: OrderStatus) -> bool:
        return new in ALLOWED_TRANSITIONS.get(current, set())

    @staticmethod
    def transition(order, new_status: OrderStatus):
        if not OrderFSM.can_transition(order.status, new_status):
            raise ValueError(
                f"Invalid transition {order.status} → {new_status}"
            )

        order.status = new_status
        order.version += 1