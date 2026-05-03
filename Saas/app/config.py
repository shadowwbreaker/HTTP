from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache


class Settings(BaseSettings):
    # =========================
    # APP
    # =========================
    APP_NAME: str = "SaaS Trading"
    DEBUG: bool = True

    BACKEND_CORS_ORIGINS: List[str] = ["*"]

    # =========================
    # DATABASE
    # =========================
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str
    POSTGRES_HOST: str
    POSTGRES_PORT: int

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"postgresql+asyncpg://"
            f"{self.POSTGRES_USER}:"
            f"{self.POSTGRES_PASSWORD}@"
            f"{self.POSTGRES_HOST}:"
            f"{self.POSTGRES_PORT}/"
            f"{self.POSTGRES_DB}"
        )

    # =========================
    # REDIS
    # =========================
    REDIS_HOST: str
    REDIS_PORT: int

    @property
    def REDIS_URL(self) -> str:
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}"

    # =========================
    # STRIPE
    # =========================
    STRIPE_SECRET_KEY: str
    STRIPE_WEBHOOK_SECRET: str

    # =========================
    # SECURITY
    # =========================
    SECRET_KEY: str
    ENCRYPTION_KEY: str  # для API-ключей (Fernet)

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache
def get_settings():
    return Settings()


settings = get_settings()
