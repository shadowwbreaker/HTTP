from sqlalchemy import Column, String, ForeignKey, Index
from sqlalchemy.orm import relationship

from app.db.base import Base
from app.db.types import UUIDType, MoneyType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class Order(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "orders"

    user_id = Column(UUIDType(), nullable=False, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=False, index=True)

    exchange_order_id = Column(String(100), nullable=True, index=True)
    client_order_id = Column(String(100), nullable=False, index=True)

    symbol = Column(String(50), nullable=False)
    side = Column(String(10), nullable=False)  # buy / sell
    type = Column(String(20), nullable=False)  # market / limit

    status = Column(String(30), nullable=False, index=True)

    price = Column(MoneyType(), nullable=True)
    quantity = Column(MoneyType(), nullable=False)

    filled_quantity = Column(MoneyType(), nullable=False, default=0)
    avg_fill_price = Column(MoneyType(), nullable=True)

    bot = relationship("Bot", back_populates="orders")
    trades = relationship("Trade", back_populates="order")

    __table_args__ = (
        Index("ix_orders_user_status", "user_id", "status"),
        Index("ix_orders_bot_status", "bot_id", "status"),
    )