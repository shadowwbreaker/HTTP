# backend/core/orders/order_transitions.py

from core.orders.order_state import OrderState


VALID_TRANSITIONS = {

    OrderState.CREATED: [
        OrderState.VALIDATED,
        OrderState.FAILED
    ],

    OrderState.VALIDATED: [
        OrderState.SENT,
        OrderState.FAILED
    ],

    OrderState.SENT: [
        OrderState.PARTIALLY_FILLED,
        OrderState.FILLED,
        OrderState.CANCELLED,
        OrderState.FAILED
    ],

    OrderState.PARTIALLY_FILLED: [
        OrderState.FILLED,
        OrderState.CANCELLED
    ],

    OrderState.FILLED: [],

    OrderState.CANCELLED: [],

    OrderState.FAILED: [],

    OrderState.EXPIRED: []
}


def is_valid_transition(current, new):

    allowed = VALID_TRANSITIONS.get(current, [])

    return new in allowed