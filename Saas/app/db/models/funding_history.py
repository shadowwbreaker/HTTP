from sqlalchemy import Column, String, ForeignKey, Index
from sqlalchemy.orm import relationship

from app.db.base import Base
from app.db.types import UUIDType, MoneyType
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class FundingHistory(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "funding_history"

    user_id = Column(UUIDType(), nullable=False, index=True)
    bot_id = Column(UUIDType(), ForeignKey("bots.id"), nullable=False)

    symbol = Column(String(50), nullable=False)

    funding_rate = Column(MoneyType(), nullable=False)
    funding_payment = Column(MoneyType(), nullable=False)

    position_size = Column(MoneyType(), nullable=False)

    bot = relationship("Bot")

    __table_args__ = (
        Index("ix_funding_user_symbol", "user_id", "symbol"),
    )