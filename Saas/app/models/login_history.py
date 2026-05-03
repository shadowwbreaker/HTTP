from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from datetime import datetime
from app.db.base import Base


class LoginHistory(Base):
    __tablename__ = "login_history"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    ip_address = Column(String)
    user_agent = Column(String)

    success = Column(Boolean)

    created_at = Column(DateTime, default=datetime.utcnow)
