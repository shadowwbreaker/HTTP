from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from fastapi import HTTPException
from app.models.bot import Bot, BotStatus
from app.schemas.bot import BotCreateSchema
from app.models.user import User
from app.core.redis import get_redis
import json


class BotService:

    def __init__(self, db: AsyncSession):
        self.db = db

    # ==========================================
    # CREATE BOT
    # ==========================================

    async def create_bot(self, user: User, data: BotCreateSchema) -> Bot:

        # SaaS restriction example
        if user.subscription == "free":
            result = await self.db.execute(
                select(Bot).where(
                    Bot.user_id == user.id,
                    Bot.is_deleted == False
                )
            )
            bots = result.scalars().all()
            if len(bots) >= 1:
                raise HTTPException(
                    status_code=403,
                    detail="Free plan allows only 1 bot"
                )

        bot = Bot(
            user_id=user.id,
            name=data.name,
            description=data.description,
            exchange=data.exchange.value,
            trading_pair=data.trading_pair,
            strategy_name=data.strategy_name,
            strategy_config=data.strategy_config,
            risk_per_trade=data.risk_per_trade,
            max_drawdown=data.max_drawdown,
            stop_loss=data.stop_loss,
            take_profit=data.take_profit,
            status=BotStatus.STOPPED
        )

        self.db.add(bot)
        await self.db.commit()
        await self.db.refresh(bot)

        return bot

    # ==========================================
    # START BOT
    # ==========================================

    async def start_bot(self, bot_id: int, user: User) -> Bot:

        bot = await self._get_user_bot(bot_id, user)

        if bot.status == BotStatus.ACTIVE:
            raise HTTPException(400, "Bot already active")

        bot.status = BotStatus.ACTIVE
        await self.db.commit()
        await self.db.refresh(bot)

        # 🔥 Publish event to Bot Runner service
        redis = get_redis()
        await redis.publish(
            "bot_events",
            json.dumps({
                "event": "start",
                "bot_id": bot.id
            })
        )

        return bot

    # ==========================================
    # PAUSE BOT
    # ==========================================

    async def pause_bot(self, bot_id: int, user: User) -> Bot:

        bot = await self._get_user_bot(bot_id, user)

        if bot.status != BotStatus.ACTIVE:
            raise HTTPException(400, "Bot not active")

        bot.status = BotStatus.PAUSED
        await self.db.commit()
        await self.db.refresh(bot)

        redis = get_redis()
        await redis.publish(
            "bot_events",
            json.dumps({
                "event": "pause",
                "bot_id": bot.id
            })
        )

        return bot

    # ==========================================
    # STOP BOT
    # ==========================================

    async def stop_bot(self, bot_id: int, user: User) -> Bot:

        bot = await self._get_user_bot(bot_id, user)

        if bot.status not in [BotStatus.ACTIVE, BotStatus.PAUSED]:
            raise HTTPException(400, "Bot not running")

        bot.status = BotStatus.STOPPED
        await self.db.commit()
        await self.db.refresh(bot)

        redis = get_redis()
        await redis.publish(
            "bot_events",
            json.dumps({
                "event": "stop",
                "bot_id": bot.id
            })
        )

        return bot

    # ==========================================
    # ARCHIVE BOT
    # ==========================================

    async def archive_bot(self, bot_id: int, user: User):

        bot = await self._get_user_bot(bot_id, user)

        bot.is_deleted = True
        bot.status = BotStatus.ARCHIVED

        await self.db.commit()

    # ==========================================
    # LIST USER BOTS
    # ==========================================

    async def get_user_bots(self, user: User):

        result = await self.db.execute(
            select(Bot).where(
                Bot.user_id == user.id,
                Bot.is_deleted == False
            )
        )

        return result.scalars().all()

    # ==========================================
    # PRIVATE HELPER
    # ==========================================

    async def _get_user_bot(self, bot_id: int, user: User) -> Bot:

        result = await self.db.execute(
            select(Bot).where(
                Bot.id == bot_id,
                Bot.user_id == user.id,
                Bot.is_deleted == False
            )
        )

        bot = result.scalar_one_or_none()

        if not bot:
            raise HTTPException(404, "Bot not found")

        return bot