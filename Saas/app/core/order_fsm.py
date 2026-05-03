# backend/core/orders/order_fsm.py

from __future__ import annotations

import enum
from typing import Dict, Set, Optional
from uuid import UUID
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import NoResultFound

from core.database import Base
from core.logging import get_logger
from core.exceptions import DomainException
from core.models.order import Order  # ВАЖНО: используем твою модель

logger = get_logger(__name__)


# =========================
# ORDER STATUS ENUM
# =========================

class OrderStatus(str, enum.Enum):
    CREATED = "CREATED"
    VALIDATED = "VALIDATED"
    SENT = "SENT"
    PARTIALLY_FILLED = "PARTIALLY_FILLED"
    FILLED = "FILLED"
    CANCELLED = "CANCELLED"
    FAILED = "FAILED"
    EXPIRED = "EXPIRED"


# =========================
# TRANSITION MATRIX
# =========================

_ALLOWED_TRANSITIONS: Dict[OrderStatus, Set[OrderStatus]] = {
    OrderStatus.CREATED: {
        OrderStatus.VALIDATED,
        OrderStatus.FAILED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.VALIDATED: {
        OrderStatus.SENT,
        OrderStatus.FAILED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.SENT: {
        OrderStatus.PARTIALLY_FILLED,
        OrderStatus.FILLED,
        OrderStatus.CANCELLED,
        OrderStatus.FAILED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.PARTIALLY_FILLED: {
        OrderStatus.PARTIALLY_FILLED,  # допустимо повторное событие
        OrderStatus.FILLED,
        OrderStatus.CANCELLED,
        OrderStatus.FAILED,
        OrderStatus.EXPIRED,
    },
    OrderStatus.FILLED: set(),
    OrderStatus.CANCELLED: set(),
    OrderStatus.FAILED: set(),
    OrderStatus.EXPIRED: set(),
}


# =========================
# EXCEPTIONS
# =========================

class InvalidOrderTransition(DomainException):
    def __init__(self, order_id: UUID, from_status: str, to_status: str):
        super().__init__(
            f"Invalid order transition: {order_id} {from_status} → {to_status}"
        )
        self.order_id = order_id
        self.from_status = from_status
        self.to_status = to_status


class OrderNotFound(DomainException):
    def __init__(self, order_id: UUID):
        super().__init__(f"Order not found: {order_id}")
        self.order_id = order_id


class OrderVersionConflict(DomainException):
    def __init__(self, order_id: UUID):
        super().__init__(f"Order version conflict: {order_id}")
        self.order_id = order_id


# =========================
# FSM SERVICE
# =========================

class OrderFSM:

    @staticmethod
    async def transition(
        session: AsyncSession,
        order_id: UUID,
        to_status: OrderStatus,
        reason: Optional[str] = None,
    ) -> Order:
        """
        Production-safe state transition with:
        - Row-level locking
        - Version control (optimistic locking)
        - Transition matrix validation
        - Atomic DB update
        """

        async with session.begin():

            # 🔒 Lock row
            result = await session.execute(
                select(Order)
                .where(Order.id == order_id)
                .with_for_update()
            )

            order: Order | None = result.scalar_one_or_none()

            if not order:
                raise OrderNotFound(order_id)

            from_status = OrderStatus(order.status)

            # ✅ Idempotent check
            if from_status == to_status:
                logger.info(
                    "Order transition skipped (idempotent)",
                    extra={
                        "order_id": str(order_id),
                        "status": from_status.value,
                    },
                )
                return order

            # 🔐 Validate transition
            allowed = _ALLOWED_TRANSITIONS.get(from_status, set())

            if to_status not in allowed:
                logger.warning(
                    "Invalid order transition attempt",
                    extra={
                        "order_id": str(order_id),
                        "from": from_status.value,
                        "to": to_status.value,
                    },
                )
                raise InvalidOrderTransition(
                    order_id,
                    from_status.value,
                    to_status.value,
                )

            # 🧠 Optimistic locking via version
            current_version = order.version

            stmt = (
                update(Order)
                .where(
                    Order.id == order_id,
                    Order.version == current_version,
                )
                .values(
                    status=to_status.value,
                    version=current_version + 1,
                    updated_at=datetime.utcnow(),
                    last_transition_reason=reason,
                )
                .execution_options(synchronize_session="fetch")
            )

            result = await session.execute(stmt)

            if result.rowcount != 1:
                logger.error(
                    "Order version conflict",
                    extra={"order_id": str(order_id)},
                )
                raise OrderVersionConflict(order_id)

            # refresh updated row
            await session.refresh(order)

            logger.info(
                "Order state transitioned",
                extra={
                    "order_id": str(order_id),
                    "from": from_status.value,
                    "to": to_status.value,
                    "new_version": order.version,
                },
            )

            return order

    @staticmethod
    def is_terminal(status: OrderStatus) -> bool:
        return status in {
            OrderStatus.FILLED,
            OrderStatus.CANCELLED,
            OrderStatus.FAILED,
            OrderStatus.EXPIRED,
        }