from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base import Base


class TwoFactorAuth(Base):
    __tablename__ = "two_factor_auth"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)

    secret = Column(String, nullable=False)
    is_enabled = Column(Boolean, default=False)

    backup_codes = Column(String, nullable=True)  # comma separated hashed codes

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="two_factor")
