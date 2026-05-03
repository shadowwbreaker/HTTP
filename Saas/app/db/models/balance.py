from sqlalchemy import Column, String, Numeric
from sqlalchemy.orm import declarative_base
from decimal import Decimal

Base = declarative_base()


class Balance(Base):
    __tablename__ = "balances"

    user_id = Column(String, primary_key=True)
    asset = Column(String, primary_key=True)

    total = Column(Numeric(38, 18), default=Decimal("0"))
    locked = Column(Numeric(38, 18), default=Decimal("0"))
    available = Column(Numeric(38, 18), default=Decimal("0"))