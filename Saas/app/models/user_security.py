from sqlalchemy import Column, Integer, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base import Base


class UserSecurity(Base):
    __tablename__ = "user_security"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)

    failed_login_attempts = Column(Integer, default=0)
    last_failed_login = Column(DateTime, nullable=True)

    is_locked = Column(Boolean, default=False)
    locked_until = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="security")
