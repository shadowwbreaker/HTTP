from sqlalchemy import Column, Integer, String, Float, Boolean
from app.db.base import Base


class SubscriptionPlan(Base):
    __tablename__ = "subscription_plans"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, unique=True, nullable=False)

    max_bots = Column(Integer, default=1)
    max_leverage = Column(Float, default=1.0)
    max_capital_per_bot = Column(Float, default=1000.0)

    allowed_strategies = Column(String)  
    # хранится как CSV: "rsi,grid,manual"

    is_active = Column(Boolean, default=True)
