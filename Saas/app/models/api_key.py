from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.db.base import Base


class APIKey(Base):
    """
    Stores encrypted exchange API keys.
    Keys are NEVER returned decrypted to the frontend.
    """

    __tablename__ = "api_keys"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    exchange = Column(String, nullable=False)  # "binance" or "bybit"

    encrypted_api_key = Column(String, nullable=False)
    encrypted_secret_key = Column(String, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
