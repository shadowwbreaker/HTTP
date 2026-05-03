from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    # ===============================
    # Database
    # ===============================
    DATABASE_URL: str

    # ===============================
    # Redis
    # ===============================
    REDIS_URL: str = "redis://localhost:6379/0"

    # ===============================
    # Binance
    # ===============================
    BINANCE_API_KEY: str = Field(default="")
    BINANCE_API_SECRET: str = Field(default="")
    BINANCE_BASE_URL: str = "https://api.binance.com"
    BINANCE_WS_BASE: str = "wss://stream.binance.com:9443"

    # Rate limits
    RATE_LIMIT_PUBLIC = 100
    RATE_LIMIT_PUBLIC_WINDOW = 60

    RATE_LIMIT_AUTH = 10
    RATE_LIMIT_AUTH_WINDOW = 60

    RATE_LIMIT_TRADING = 30
    RATE_LIMIT_TRADING_WINDOW = 60


    # Retry settings
    RETRY_MAX_ATTEMPTS = 5
    RETRY_BASE_DELAY = 0.5
    RETRY_MAX_DELAY = 8
    RETRY_TIMEOUT = 15

    PLAN_FREE_BOT_LIMIT = 1
    PLAN_PRO_BOT_LIMIT = 5

    SHUTDOWN_TIMEOUT = 30
    
    # Risk settings
    RISK_MAX_EXPOSURE_PCT = 0.30
    RISK_MAX_DAILY_LOSS = 500
    RISK_MAX_DRAWDOWN_PCT = 0.25
    RISK_MAX_CONSECUTIVE_LOSSES = 5
    RISK_COOLDOWN_SECONDS = 3600

    class Config:
        env_file = ".env"


settings = Settings()