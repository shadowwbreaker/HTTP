# backend/models/exchange_keys.py

from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from models.base import Base


class ExchangeKey(Base):

    __tablename__ = "exchange_keys"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    exchange: Mapped[str] = mapped_column(String(50))

    encrypted_api_key: Mapped[str] = mapped_column(String)

    encrypted_api_secret: Mapped[str] = mapped_column(String)

    created_at: Mapped[str]