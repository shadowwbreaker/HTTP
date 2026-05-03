from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum


class SubscriptionType(str, enum.Enum):
    FREE = "free"
    PRO = "pro"


class User(Base):
    __tablename__ = "users"

    # -------------------------
    # Primary
    # -------------------------
    id = Column(Integer, primary_key=True, index=True)

    # -------------------------
    # Auth
    # -------------------------
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # -------------------------
    # System flags
    # -------------------------
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)

    subscription = Column(
        Enum(SubscriptionType),
        default=SubscriptionType.FREE,
        nullable=False
    )

    # -------------------------
    # Relations
    # -------------------------
    bots = relationship(
        "Bot",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    # -------------------------
    # Timestamps
    # -------------------------
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )