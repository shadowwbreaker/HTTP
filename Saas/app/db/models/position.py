from sqlalchemy import Column, String, Numeric, Boolean, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import declarative_base
from decimal import Decimal
from app.core.positions.enums import PositionSide, MarketType

Base = declarative_base()


class Position(Base):
    __tablename__ = "positions"

    id = Column(String, primary_key=True)

    user_id = Column(String, nullable=False)
    bot_id = Column(String, nullable=False)

    symbol = Column(String, nullable=False)
    market_type = Column(Enum(MarketType), nullable=False)

    side = Column(Enum(PositionSide), nullable=False)

    quantity = Column(Numeric(38, 18), default=Decimal("0"))
    entry_price = Column(Numeric(38, 18), default=Decimal("0"))

    leverage = Column(Numeric(10, 2), default=Decimal("1"))

    margin = Column(Numeric(38, 18), default=Decimal("0"))
    maintenance_margin = Column(Numeric(38, 18), default=Decimal("0"))

    liquidation_price = Column(Numeric(38, 18), default=Decimal("0"))

    realized_pnl = Column(Numeric(38, 18), default=Decimal("0"))
    unrealized_pnl = Column(Numeric(38, 18), default=Decimal("0"))

    funding_paid = Column(Numeric(38, 18), default=Decimal("0"))

    is_closed = Column(Boolean, default=False)