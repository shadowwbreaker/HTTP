from sqlalchemy import Column, String, ForeignKey, Index
from sqlalchemy.orm import relationship

from app.db.base import Base
from app.db.types import UUIDType, MoneyType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class PositionSnapshot(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "position_snapshots"

    user_id = Column(UUIDType(), nullable=False, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=False)

    symbol = Column(String(50), nullable=False)
    market_type = Column(String(20), nullable=False)

    quantity = Column(MoneyType(), nullable=False)
    entry_price = Column(MoneyType(), nullable=True)

    unrealized_pnl = Column(MoneyType(), nullable=True)
    realized_pnl = Column(MoneyType(), nullable=False, default=0)

    bot = relationship("Bot")

    __table_args__ = (
        Index("ix_positions_user_symbol", "user_id", "symbol"),
    )