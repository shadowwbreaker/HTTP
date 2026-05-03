from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    stripe_session_id = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String, default="usd")

    status = Column(String, default="pending")

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")
