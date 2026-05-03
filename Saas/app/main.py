from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from contextlib import asynccontextmanager

from app.core.rate_limit import limiter, rate_limit_exceeded_handler
from app.middleware.security_headers import SecurityHeadersMiddleware
from app.core.logging_config import setup_logging

from app.core.redis import init_redis, close_redis
from app.db.session import engine

from app.trading.engine import TradingEngine

from app.api import auth as api_auth
from app.api import sessions as api_sessions
from app.api import bots as api_bots
from app.api import payments as api_payments
from app.api import exchange_accounts as api_exchange_accounts

from app.api.v1 import analytics as v1_analytics
from app.api.v1 import bots as v1_bots
from app.api.v1 import payments as v1_payments
from app.api.v1 import ws as v1_ws

from app.routes import auth as auth_routes
from app.routes import two_factor as two_factor_routes
from app.routes import security as security_routes
from core.middleware.rate_limit_middleware import RateLimitMiddleware

from core.middleware.subscription_middleware import SubscriptionMiddleware
from core.lifecycle.shutdown_manager import ShutdownManager
from fastapi import FastAPI
from core.recovery.startup import startup_recovery


# ==========================================================
# Lifespan
# ==========================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    setup_logging()
    print("🚀 Starting Trading Bot SaaS API...")

    # Redis
    await init_redis()
    print("📡 Redis connected")

    # Trading Engine
    trading_engine = TradingEngine()
    app.state.trading_engine = trading_engine

    await trading_engine.start()
    print("🤖 Trading Engine started")

    yield

    # Shutdown
    await trading_engine.shutdown()
    print("🤖 Trading Engine stopped")

    await close_redis()
    await engine.dispose()

    print("🛑 Shutdown complete")

    await limiter.initialize()


# ==========================================================
# Create App
# ==========================================================

def create_application() -> FastAPI:

    app = FastAPI(
        title="Trading Bot SaaS API",
        version="2.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # Rate limiting
    app.state.limiter = limiter
    app.add_exception_handler(
        RateLimitExceeded,
        rate_limit_exceeded_handler
    )
    app.add_middleware(SlowAPIMiddleware)

    # Security
    app.add_middleware(SecurityHeadersMiddleware)

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers
    app.include_router(api_auth.router, prefix="/api")
    app.include_router(api_sessions.router, prefix="/api")
    app.include_router(api_bots.router, prefix="/api")
    app.include_router(api_payments.router, prefix="/api")
    app.include_router(api_exchange_accounts.router, prefix="/api")

    app.include_router(v1_analytics.router, prefix="/api/v1")
    app.include_router(v1_bots.router, prefix="/api/v1")
    app.include_router(v1_payments.router, prefix="/api/v1")
    app.include_router(v1_ws.router, prefix="/api/v1")

    app.include_router(auth_routes.router, prefix="/api")
    app.include_router(two_factor_routes.router, prefix="/api")
    app.include_router(security_routes.router, prefix="/api")
    app.add_middleware(RateLimitMiddleware, redis=redis_instance)
    app.add_middleware(SubscriptionMiddleware, redis=redis_instance)

    @app.get("/health", tags=["system"])
    async def health_check():
        return {
            "status": "ok",
            "service": "Trading Bot SaaS API",
            "version": "2.0.0",
            "trading_engine": "running",
        }

    return app

    shutdown_manager = ShutdownManager(
    shutdown_timeout=settings.SHUTDOWN_TIMEOUT
)

@app.on_event("startup")
async def startup_event():
    shutdown_manager.bind_signals()

@app.on_event("shutdown")
async def shutdown_event():
    await shutdown_manager.initiate_shutdown()
app = create_application()

@app.on_event("startup")
async def on_startup():

    await startup_recovery()