from sqlalchemy import Column, String, Float, Integer, DateTime, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import declarative_base
from core.orders.enums import OrderStatus

Base = declarative_base()


class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    bot_id = Column(String, nullable=False)
    symbol = Column(String, nullable=False)

    side = Column(String, nullable=False)
    type = Column(String, nullable=False)

    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=True)

    filled_quantity = Column(Float, default=0)
    avg_fill_price = Column(Float, default=0)

    status = Column(Enum(OrderStatus), default=OrderStatus.CREATED)

    version = Column(Integer, default=1)

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())