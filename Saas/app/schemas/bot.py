from pydantic import BaseModel, Field, field_validator, model_validator
from typing import Optional, Dict, Any
from enum import Enum
import re


# ===============================
# ENUMS
# ===============================

class BotStatus(str, Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    PAUSED = "paused"
    STOPPED = "stopped"
    ERROR = "error"
    ARCHIVED = "archived"


class ExchangeName(str, Enum):
    BINANCE = "binance"
    BYBIT = "bybit"
    OKX = "okx"


# ===============================
# STRATEGY CONFIGS
# ===============================

class BaseStrategyConfig(BaseModel):
    pass


class MovingAverageStrategyConfig(BaseStrategyConfig):
    fast_period: int = Field(..., ge=1, le=200)
    slow_period: int = Field(..., ge=1, le=400)

    @model_validator(mode="after")
    def validate_ma_logic(self):
        if self.fast_period >= self.slow_period:
            raise ValueError("fast_period must be < slow_period")
        return self


class RSIStrategyConfig(BaseStrategyConfig):
    period: int = Field(..., ge=2, le=200)
    overbought: float = Field(..., ge=50, le=100)
    oversold: float = Field(..., ge=0, le=50)

    @model_validator(mode="after")
    def validate_rsi_logic(self):
        if self.oversold >= self.overbought:
            raise ValueError("oversold must be < overbought")
        return self


# ===============================
# BOT CREATE SCHEMA
# ===============================

class BotCreateSchema(BaseModel):
    name: str = Field(..., min_length=3, max_length=100)
    description: Optional[str] = Field(None, max_length=1000)

    exchange: ExchangeName
    trading_pair: str = Field(..., min_length=6, max_length=20)

    strategy_name: str
    strategy_config: Dict[str, Any]

    risk_per_trade: float = Field(..., gt=0, le=10)
    max_drawdown: float = Field(..., gt=0, le=100)
    stop_loss: Optional[float] = Field(None, gt=0, le=100)
    take_profit: Optional[float] = Field(None, gt=0, le=500)

    # ===============================
    # VALIDATORS
    # ===============================

    @field_validator("trading_pair")
    @classmethod
    def validate_pair(cls, v):
        pattern = r"^[A-Z0-9]{3,10}USDT$"
        if not re.match(pattern, v):
            raise ValueError("Trading pair must look like BTCUSDT")
        return v

    @field_validator("strategy_name")
    @classmethod
    def validate_strategy_name(cls, v):
        allowed = ["moving_average", "rsi"]
        if v not in allowed:
            raise ValueError(f"Strategy must be one of {allowed}")
        return v

    @model_validator(mode="after")
    def validate_strategy_config(self):
        strategy = self.strategy_name
        config = self.strategy_config

        if strategy == "moving_average":
            MovingAverageStrategyConfig(**config)

        elif strategy == "rsi":
            RSIStrategyConfig(**config)

        else:
            raise ValueError("Invalid strategy")

        return self


# ===============================
# BOT RESPONSE SCHEMA
# ===============================

class BotResponseSchema(BaseModel):
    id: int
    name: str
    exchange: ExchangeName
    trading_pair: str
    strategy_name: str

    risk_per_trade: float
    max_drawdown: float

    total_profit: float
    total_trades: int
    win_rate: float

    status: BotStatus

    class Config:
        from_attributes = True