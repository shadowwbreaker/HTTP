# backend/core/middleware/subscription_middleware.py

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

from core.subscription.subscription_enforcer import SubscriptionEnforcer


class SubscriptionMiddleware(BaseHTTPMiddleware):

    def __init__(self, app, redis):
        super().__init__(app)
        self.enforcer = SubscriptionEnforcer(redis)

    async def dispatch(self, request: Request, call_next):

        user = getattr(request.state, "user", None)

        if not user:
            return await call_next(request)

        path = request.url.path

        protected_paths = (
            "/trade",
            "/orders",
            "/bots",
        )

        if any(path.startswith(p) for p in protected_paths):

            db = request.state.db

            await self.enforcer.enforce_access(
                user_id=str(user.id),
                db=db,
                path=path,
            )

        return await call_next(request)