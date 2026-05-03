from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from datetime import datetime
from app.db.base import Base


class SecurityToken(Base):
    __tablename__ = "security_tokens"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    jti = Column(String, unique=True, index=True)
    refresh_token = Column(String, unique=True, index=True)

    ip_address = Column(String)
    user_agent = Column(String)

    is_revoked = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime)
