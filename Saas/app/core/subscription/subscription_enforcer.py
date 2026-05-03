# backend/core/subscription/subscription_enforcer.py

from datetime import datetime, timedelta
from typing import Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from redis.asyncio import Redis

from fastapi import HTTPException, status

from core.models.subscription import Subscription
from core.models.bot import Bot
from core.logging import get_logger
from core.config import settings


logger = get_logger(__name__)


CACHE_TTL = 60  # seconds


class SubscriptionEnforcer:

    def __init__(self, redis: Redis):
        self.redis = redis

    async def enforce_access(
        self,
        user_id: str,
        db: AsyncSession,
        path: str,
    ):

        subscription = await self._get_subscription(user_id, db)

        if not subscription:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="Active subscription required",
            )

        if not self._is_active(subscription):
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="Subscription expired",
            )

        if path.startswith("/bots") or path.startswith("/trade"):
            await self._enforce_bot_limit(user_id, db, subscription.plan)

    async def _get_subscription(
        self,
        user_id: str,
        db: AsyncSession,
    ) -> Optional[Subscription]:

        cache_key = f"subscription:{user_id}"

        cached = await self.redis.get(cache_key)
        if cached:
            return Subscription.from_cache_json(cached)

        stmt = select(Subscription).where(
            Subscription.user_id == user_id,
            Subscription.status == "active",
        )

        result = await db.execute(stmt)
        subscription = result.scalar_one_or_none()

        if subscription:
            await self.redis.set(
                cache_key,
                subscription.to_cache_json(),
                ex=CACHE_TTL,
            )

        return subscription

    def _is_active(self, subscription: Subscription) -> bool:

        now = datetime.utcnow()

        if subscription.expires_at and subscription.expires_at < now:

            if subscription.grace_period_days:
                grace_limit = subscription.expires_at + timedelta(
                    days=subscription.grace_period_days
                )
                return now < grace_limit

            return False

        return True

    async def _enforce_bot_limit(
        self,
        user_id: str,
        db: AsyncSession,
        plan: str,
    ):

        if plan == "free":
            max_bots = settings.PLAN_FREE_BOT_LIMIT
        elif plan == "pro":
            max_bots = settings.PLAN_PRO_BOT_LIMIT
        else:
            max_bots = settings.PLAN_PRO_BOT_LIMIT

        stmt = select(func.count()).select_from(Bot).where(
            Bot.user_id == user_id,
            Bot.is_active == True,
        )

        result = await db.execute(stmt)
        bot_count = result.scalar()

        if bot_count >= max_bots:
            raise HTTPException(
                status_code=403,
                detail="Bot limit reached for your plan",
            )