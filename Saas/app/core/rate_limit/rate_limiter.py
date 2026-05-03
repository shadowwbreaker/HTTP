# backend/core/rate_limit/rate_limiter.py

import time
from typing import Optional

from redis.asyncio import Redis
from fastapi import Request, HTTPException
from starlette.responses import Response

from core.logging import get_logger
from core.config import settings

logger = get_logger(__name__)


class RateLimiter:

    LUA_SCRIPT = """
    local key = KEYS[1]
    local limit = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])
    local now = tonumber(ARGV[3])

    redis.call("ZREMRANGEBYSCORE", key, 0, now - window)
    local current = redis.call("ZCARD", key)

    if current >= limit then
        return current
    end

    redis.call("ZADD", key, now, now)
    redis.call("EXPIRE", key, window)
    return current + 1
    """

    def __init__(self, redis: Redis):
        self.redis = redis
        self.script_sha = None

    async def initialize(self):
        self.script_sha = await self.redis.script_load(self.LUA_SCRIPT)

    async def enforce(
        self,
        request: Request,
        response: Response,
        limit: int,
        window_seconds: int,
        scope: str,
    ):
        identifier = await self._build_identifier(request, scope)

        key = f"rate_limit:{scope}:{identifier}"
        now = int(time.time())

        try:
            current = await self.redis.evalsha(
                self.script_sha,
                1,
                key,
                limit,
                window_seconds,
                now,
            )
        except Exception:
            logger.exception("Rate limiter Redis failure")
            return  # Fail open (не убиваем прод из-за Redis)

        remaining = max(0, limit - current)

        response.headers["X-RateLimit-Limit"] = str(limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Window"] = str(window_seconds)

        if current > limit:
            logger.warning(
                "Rate limit exceeded",
                extra={
                    "scope": scope,
                    "identifier": identifier,
                },
            )
            raise HTTPException(status_code=429, detail="Rate limit exceeded")

    async def _build_identifier(self, request: Request, scope: str) -> str:
        user = getattr(request.state, "user", None)

        if user and scope != "public":
            return f"user:{user.id}"

        ip = request.client.host
        return f"ip:{ip}"