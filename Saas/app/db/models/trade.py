from sqlalchemy import Column, String, ForeignKey, Index
from sqlalchemy.orm import relationship

from app.db.base import Base
from app.db.types import UUIDType, MoneyType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class Trade(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "trades"

    user_id = Column(UUIDType(), nullable=False, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=False)
    order_id = Column(UUIDType(), ForeignKey("orders.id"), nullable=False)

    exchange_trade_id = Column(String(100), nullable=False, index=True)

    symbol = Column(String(50), nullable=False)
    side = Column(String(10), nullable=False)

    price = Column(MoneyType(), nullable=False)
    quantity = Column(MoneyType(), nullable=False)

    fee = Column(MoneyType(), nullable=False)
    fee_asset = Column(String(20), nullable=False)

    realized_pnl = Column(MoneyType(), nullable=True)

    bot = relationship("Bot", back_populates="trades")
    order = relationship("Order", back_populates="trades")

    __table_args__ = (
        Index("ix_trades_user_symbol", "user_id", "symbol"),
    )