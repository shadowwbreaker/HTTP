from sqlalchemy import Column, String, ForeignKey, Index, Enum, Boolean
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base import Base
from app.db.types import UUIDType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class RiskEvent(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "risk_events"

    # ---------------------------------------------------------
    # Relations
    # ---------------------------------------------------------

    user_id = Column(UUIDType(), nullable=False, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=True, index=True)

    # ---------------------------------------------------------
    # Classification
    # ---------------------------------------------------------

    event_type = Column(String(50), nullable=False, index=True)

    severity = Column(
        Enum("info", "warning", "critical", name="risk_severity_enum"),
        nullable=False,
    )

    # ---------------------------------------------------------
    # Details
    # ---------------------------------------------------------

    description = Column(String(500), nullable=False)

    metadata = Column(JSONB, nullable=True)

    # ---------------------------------------------------------
    # State
    # ---------------------------------------------------------

    is_resolved = Column(Boolean, default=False, nullable=False)

    # ---------------------------------------------------------
    # Indexes
    # ---------------------------------------------------------

    __table_args__ = (
        Index("ix_risk_user_type", "user_id", "event_type"),
        Index("ix_risk_user_bot", "user_id", "bot_id"),
    )