from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.db.base import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    stripe_customer_id = Column(String, nullable=True)
    stripe_subscription_id = Column(String, nullable=True)

    plan = Column(String, default="free")  # free / pro
    status = Column(String, default="inactive")  # active / canceled / past_due / inactive

    current_period_end = Column(DateTime, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
