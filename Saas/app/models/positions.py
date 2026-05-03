# backend/models/positions.py

from sqlalchemy import String, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from models.base import Base


class Position(Base):

    __tablename__ = "positions"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    bot_id: Mapped[int]

    symbol: Mapped[str] = mapped_column(String(20))

    quantity: Mapped[float] = mapped_column(default=0)

    avg_entry_price: Mapped[float] = mapped_column(default=0)

    realized_pnl: Mapped[float] = mapped_column(default=0)

    unrealized_pnl: Mapped[float] = mapped_column(default=0)

    fees_paid: Mapped[float] = mapped_column(default=0)

    created_at: Mapped[str]