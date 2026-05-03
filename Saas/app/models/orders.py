# backend/models/orders.py

from sqlalchemy import String, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from models.base import Base


class Order(Base):

    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    bot_id: Mapped[int]

    exchange_order_id: Mapped[str] = mapped_column(String(120), nullable=True)

    symbol: Mapped[str] = mapped_column(String(20))

    side: Mapped[str] = mapped_column(String(10))

    order_type: Mapped[str] = mapped_column(String(20))

    quantity: Mapped[float]

    price: Mapped[float]

    filled_quantity: Mapped[float] = mapped_column(default=0)

    avg_fill_price: Mapped[float] = mapped_column(default=0)

    status: Mapped[str] = mapped_column(String(50))

    version: Mapped[int] = mapped_column(default=1)

    created_at: Mapped[str]