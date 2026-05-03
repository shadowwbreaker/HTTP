from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func
from app.db.base import Base


class AuditTrail(Base):
    """
    Enterprise-grade audit trail.
    Tracks all critical data mutations inside the platform.

    Used for:
    - Bot updates
    - API key changes
    - Risk setting changes
    - Subscription upgrades
    - Admin actions
    """

    __tablename__ = "audit_trail"

    id = Column(Integer, primary_key=True, index=True)

    # User who performed the action
    user_id = Column(Integer, nullable=False, index=True)

    # Entity type: bot, api_key, user, subscription, etc.
    entity = Column(String, nullable=False)

    # ID of the affected entity
    entity_id = Column(Integer, nullable=False)

    # Action type: create, update, delete
    action = Column(String, nullable=False)

    # Previous state (before update)
    old_value = Column(JSON, nullable=True)

    # New state (after update)
    new_value = Column(JSON, nullable=True)

    # Timestamp
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
