from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime
from app.db.base import Base


class RiskEvent(Base):
    __tablename__ = "risk_events"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    ip_address = Column(String)
    user_agent = Column(String)

    risk_score = Column(Integer)
    reason = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)
