from sqlalchemy import Column, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base import Base
from app.db.types import UUIDType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class Bot(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "bots"

    user_id = Column(UUIDType(), ForeignKey("users.id"), nullable=False, index=True)

    name = Column(String(100), nullable=False)
    exchange = Column(String(50), nullable=False)
    symbol = Column(String(50), nullable=False)

    market_type = Column(String(20), nullable=False)  # spot / futures
    is_active = Column(Boolean, default=True, nullable=False)

    config = Column(JSONB, nullable=False)  # strategy config

    user = relationship("User", back_populates="bots")
    orders = relationship("Order", back_populates="bot")
    trades = relationship("Trade", back_populates="bot")