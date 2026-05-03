from sqlalchemy import Column, String, Numeric, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import declarative_base
from decimal import Decimal

Base = declarative_base()


class OrderHistory(Base):
    __tablename__ = "order_history"

    id = Column(String, primary_key=True)
    order_id = Column(String, nullable=False)

    old_status = Column(String)
    new_status = Column(String)

    changed_at = Column(DateTime, server_default=func.now())