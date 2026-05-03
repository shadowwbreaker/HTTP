from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Enum,
    JSON,
    Float,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class BotStatus(str, enum.Enum):
    DRAFT = "draft"          # создан, но не запущен
    ACTIVE = "active"        # работает
    PAUSED = "paused"        # временно остановлен
    STOPPED = "stopped"      # остановлен полностью
    ERROR = "error"          # ошибка
    ARCHIVED = "archived"    # удалён (soft delete)


class Bot(Base):
    __tablename__ = "bots"

    id = Column(Integer, primary_key=True, index=True)

    # Основная информация
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)

    # Владелец
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Статус
    status = Column(
        Enum(BotStatus),
        default=BotStatus.DRAFT,
        nullable=False,
        index=True
    )

    # Биржа
    exchange = Column(String(50), nullable=False)
    trading_pair = Column(String(20), nullable=False)

    # Настройки стратегии
    strategy_name = Column(String(100), nullable=False)
    strategy_version = Column(String(20), default="1.0")

    strategy_config = Column(JSON, nullable=False)  # параметры стратегии

    # Risk management
    risk_per_trade = Column(Float, default=1.0)  # % депозита
    max_drawdown = Column(Float, default=10.0)   # %
    stop_loss = Column(Float, nullable=True)
    take_profit = Column(Float, nullable=True)

    # Runtime метрики
    total_profit = Column(Float, default=0.0)
    total_trades = Column(Integer, default=0)
    win_rate = Column(Float, default=0.0)

    # Soft delete
    is_deleted = Column(Boolean, default=False)

    # timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="bots")
    trades = relationship(
        "Trade",
        back_populates="bot",
        cascade="all, delete-orphan"
    )