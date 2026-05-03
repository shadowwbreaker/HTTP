from sqlalchemy import Column, String, Boolean
from sqlalchemy.orm import relationship

from app.db.base import Base
from app.db.models.mixins import UUIDPrimaryKeyMixin, TimestampMixin


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "users"

    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)

    is_active = Column(Boolean, default=True, nullable=False)
    is_admin = Column(Boolean, default=False, nullable=False)

    # relationships
    bots = relationship("Bot", back_populates="user", cascade="all, delete-orphan")