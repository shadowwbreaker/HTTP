# backend/core/middleware/rate_limit_middleware.py

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from core.rate_limit.rate_limiter import RateLimiter
from core.config import settings


class RateLimitMiddleware(BaseHTTPMiddleware):

    def __init__(self, app, redis):
        super().__init__(app)
        self.limiter = RateLimiter(redis)

    async def dispatch(self, request: Request, call_next):
        response = Response("Internal server error", status_code=500)

        # Determine scope
        path = request.url.path

        if path.startswith("/auth"):
            scope = "auth"
            limit = settings.RATE_LIMIT_AUTH
            window = settings.RATE_LIMIT_AUTH_WINDOW

        elif path.startswith("/trade") or path.startswith("/orders"):
            scope = "trading"
            limit = settings.RATE_LIMIT_TRADING
            window = settings.RATE_LIMIT_TRADING_WINDOW

        else:
            scope = "public"
            limit = settings.RATE_LIMIT_PUBLIC
            window = settings.RATE_LIMIT_PUBLIC_WINDOW

        await self.limiter.enforce(
            request=request,
            response=response,
            limit=limit,
            window_seconds=window,
            scope=scope,
        )

        response = await call_next(request)
        return response