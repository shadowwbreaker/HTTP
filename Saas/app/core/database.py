from sqlalchemy.ext.asyncio import (
    AsyncSession,
    create_async_engine,
    async_sessionmaker
)
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import NullPool
from app.core.config import settings

# =====================================================
# ASYNC ENGINE
# =====================================================

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    pool_pre_ping=True,
    pool_recycle=3600,
)

# =====================================================
# ASYNC SESSION FACTORY
# =====================================================

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

# =====================================================
# BASE MODEL
# =====================================================

Base = declarative_base()

# =====================================================
# FASTAPI DEPENDENCY
# =====================================================

async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

# =====================================================
# RUNNER DB FACTORY
# (для background задач)
# =====================================================

def db_factory() -> AsyncSession:
    """
    Используется BotRunner.
    Возвращает новый AsyncSession.
    """
    return AsyncSessionLocal()

# =====================================================
# CREATE ALL TABLES (для dev режима)
# =====================================================

async def init_models():
    """
    Создание таблиц (использовать только в dev).
    В production — Alembic.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

# =====================================================
# SHUTDOWN HANDLER
# =====================================================

async def close_engine():
    await engine.dispose()