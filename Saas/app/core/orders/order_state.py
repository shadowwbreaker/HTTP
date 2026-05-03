# backend/core/orders/order_state.py

from enum import Enum


class OrderState(str, Enum):

    CREATED = "CREATED"

    VALIDATED = "VALIDATED"

    SENT = "SENT"

    PARTIALLY_FILLED = "PARTIALLY_FILLED"

    FILLED = "FILLED"

    CANCELLED = "CANCELLED"

    FAILED = "FAILED"

    EXPIRED = "EXPIRED"