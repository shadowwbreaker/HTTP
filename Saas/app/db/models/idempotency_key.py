from datetime import datetime, timezone

from sqlalchemy import Column, String, DateTime, Index
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base import Base
from app.db.types import UUIDType
from app.db.models.mixins import UUIDPrimaryKeyMixin


class IdempotencyKey(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "idempotency_keys"

    user_id = Column(UUIDType(), nullable=False, index=True)

    key = Column(String(255), nullable=False)
    scope = Column(String(100), nullable=False)  # order_create, withdraw, etc.

    request_hash = Column(String(255), nullable=False)

    response_data = Column(JSONB, nullable=True)

    expires_at = Column(DateTime(timezone=True), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_idem_user_scope_key", "user_id", "scope", "key", unique=True),
    )