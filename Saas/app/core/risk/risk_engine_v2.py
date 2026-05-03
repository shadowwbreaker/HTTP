# backend/core/risk/risk_engine_v2.py

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from redis.asyncio import Redis

from core.models.position import Position
from core.models.trade import Trade
from core.models.risk_event import RiskEvent
from core.logging import get_logger
from core.config import settings


logger = get_logger(__name__)


class RiskViolation(Exception):
    pass


class EmergencyStopTriggered(Exception):
    pass


class RiskEngineV2:

    def __init__(self, redis: Redis):
        self.redis = redis

    # ==========================================
    # PRE-TRADE VALIDATION
    # ==========================================

    async def validate_pre_trade(
        self,
        user_id: str,
        db: AsyncSession,
        proposed_notional: Decimal,
        account_balance: Decimal,
    ):

        await self._check_emergency_stop(user_id)

        max_exposure = account_balance * Decimal(settings.RISK_MAX_EXPOSURE_PCT)

        current_exposure = await self._get_current_exposure(user_id, db)

        if current_exposure + proposed_notional > max_exposure:
            await self._emit_event(
                db,
                user_id,
                "CRITICAL",
                "Max portfolio exposure exceeded",
            )
            raise RiskViolation("Portfolio exposure limit exceeded")

        await self._check_daily_loss(user_id, db)
        await self._check_drawdown(user_id, db)

    # ==========================================
    # POST-TRADE UPDATE
    # ==========================================

    async def update_after_trade(
        self,
        user_id: str,
        db: AsyncSession,
        pnl: Decimal,
    ):

        if pnl < 0:
            await self._increment_consecutive_losses(user_id)
        else:
            await self._reset_consecutive_losses(user_id)

        await self._check_consecutive_loss_limit(user_id, db)

    # ==========================================
    # CORE CHECKS
    # ==========================================

    async def _get_current_exposure(
        self,
        user_id: str,
        db: AsyncSession,
    ) -> Decimal:

        stmt = select(func.coalesce(func.sum(Position.notional), 0)).where(
            Position.user_id == user_id,
            Position.is_open == True,
        )

        result = await db.execute(stmt)
        return Decimal(result.scalar())

    async def _check_daily_loss(self, user_id: str, db: AsyncSession):

        today = datetime.utcnow().date()

        stmt = select(func.coalesce(func.sum(Trade.pnl), 0)).where(
            Trade.user_id == user_id,
            Trade.closed_at >= datetime.combine(today, datetime.min.time()),
        )

        result = await db.execute(stmt)
        daily_pnl = Decimal(result.scalar())

        if daily_pnl < -Decimal(settings.RISK_MAX_DAILY_LOSS):
            await self._emit_event(
                db,
                user_id,
                "CRITICAL",
                "Max daily loss exceeded",
            )
            raise RiskViolation("Daily loss limit exceeded")

    async def _check_drawdown(self, user_id: str, db: AsyncSession):

        stmt = select(
            func.max(Trade.equity_after_trade),
            func.min(Trade.equity_after_trade),
        ).where(Trade.user_id == user_id)

        result = await db.execute(stmt)
        max_equity, min_equity = result.first()

        if not max_equity:
            return

        drawdown = (Decimal(max_equity) - Decimal(min_equity)) / Decimal(max_equity)

        if drawdown > Decimal(settings.RISK_MAX_DRAWDOWN_PCT):
            await self._emit_event(
                db,
                user_id,
                "CRITICAL",
                "Max drawdown exceeded",
            )
            raise RiskViolation("Drawdown limit exceeded")

    async def _check_consecutive_loss_limit(self, user_id: str, db: AsyncSession):

        key = f"risk:consecutive_losses:{user_id}"
        losses = await self.redis.get(key)

        if losses and int(losses) >= settings.RISK_MAX_CONSECUTIVE_LOSSES:
            await self._emit_event(
                db,
                user_id,
                "WARNING",
                "Consecutive loss limit reached — cooldown activated",
            )
            await self._activate_cooldown(user_id)

    # ==========================================
    # REDIS-BASED CONTROLS
    # ==========================================

    async def _increment_consecutive_losses(self, user_id: str):
        key = f"risk:consecutive_losses:{user_id}"
        await self.redis.incr(key)
        await self.redis.expire(key, 86400)

    async def _reset_consecutive_losses(self, user_id: str):
        key = f"risk:consecutive_losses:{user_id}"
        await self.redis.delete(key)

    async def _activate_cooldown(self, user_id: str):
        key = f"risk:cooldown:{user_id}"
        await self.redis.set(key, "1", ex=settings.RISK_COOLDOWN_SECONDS)

    async def _check_emergency_stop(self, user_id: str):

        if await self.redis.get("risk:global_emergency_stop"):
            raise EmergencyStopTriggered("Global emergency stop active")

        if await self.redis.get(f"risk:cooldown:{user_id}"):
            raise RiskViolation("User cooldown active")

    async def activate_global_emergency_stop(self):
        await self.redis.set("risk:global_emergency_stop", "1")

    async def deactivate_global_emergency_stop(self):
        await self.redis.delete("risk:global_emergency_stop")

    # ==========================================
    # EVENT EMISSION
    # ==========================================

    async def _emit_event(
        self,
        db: AsyncSession,
        user_id: str,
        level: str,
        message: str,
    ):

        event = RiskEvent(
            user_id=user_id,
            level=level,
            message=message,
            created_at=datetime.utcnow(),
        )

        db.add(event)
        await db.commit()

        logger.warning(
            "Risk event emitted",
            extra={
                "user_id": user_id,
                "level": level,
                "message": message,
            },
        )