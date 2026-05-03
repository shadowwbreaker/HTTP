from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from uuid import uuid4
from datetime import datetime
import enum

Base = declarative_base()

class LogType(str, enum.Enum):
    info = "info"
    warning = "warning"
    error = "error"
    trade = "trade"

class BotLog(Base):
    __tablename__ = "bot_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    bot_id = Column(UUID(as_uuid=True), ForeignKey("bots.id"), nullable=False)
    bot_run_id = Column(UUID(as_uuid=True), ForeignKey("bot_runs.id"), nullable=True)
    log_type = Column(Enum(LogType), default=LogType.info)
    message = Column(String, nullable=False)
    price = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
