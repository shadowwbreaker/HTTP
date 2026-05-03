import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.db.base import Base
from app.main import create_application
from app.db.session import get_db

DATABASE_URL = "sqlite+aiosqlite:///:memory:"

# --- Асинхронный движок и сессия ---
engine_test = create_async_engine(DATABASE_URL, echo=True)
TestingSessionLocal = sessionmaker(
    bind=engine_test,
    class_=AsyncSession,
    expire_on_commit=False
)

# --- Переопределяем get_db для тестов ---
async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session

# --- Приложение ---
@pytest.fixture(scope="session")
def app():
    _app = create_application()
    _app.dependency_overrides[get_db] = override_get_db
    return _app

# --- Async TestClient ---
@pytest.fixture(scope="session")
async def client(app):
    async with AsyncClient(app=app, base_url="http://testserver") as ac:
        yield ac

# --- Создание схемы БД перед тестами ---
@pytest.fixture(scope="session", autouse=True)
async def prepare_database():
    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
