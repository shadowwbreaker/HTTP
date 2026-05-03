from sqlalchemy import Column, String, ForeignKey, Index
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base import Base
from app.db.types import UUIDType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class ErrorLog(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "error_logs"

    user_id = Column(UUIDType(), nullable=True, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=True)

    error_type = Column(String(100), nullable=False)
    message = Column(String(1000), nullable=False)

    context = Column(JSONB, nullable=True)

    severity = Column(String(20), nullable=False, default="error")

    __table_args__ = (
        Index("ix_error_user_type", "user_id", "error_type"),
    )