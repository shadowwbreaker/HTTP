import asyncio
import json
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.models.bot import Bot
from app.services.trading_engine import TradingEngine
from app.core.redis import get_redis


class BotRunnerService:

    def __init__(self):
        self.active_bots = {}

    # =====================================================
    # START BOT
    # =====================================================

    async def start_bot(self, bot_id: int):

        if bot_id in self.active_bots:
            return

        async with AsyncSessionLocal() as db:
            result = await db.execute(
                select(Bot).where(Bot.id == bot_id)
            )
            bot = result.scalar_one_or_none()

            if not bot:
                return

            engine = TradingEngine(db, bot)

            task = asyncio.create_task(engine.run())

            self.active_bots[bot_id] = {
                "engine": engine,
                "task": task
            }

    # =====================================================
    # STOP BOT
    # =====================================================

    async def stop_bot(self, bot_id: int):

        if bot_id not in self.active_bots:
            return

        engine = self.active_bots[bot_id]["engine"]
        task = self.active_bots[bot_id]["task"]

        await engine.stop()
        task.cancel()

        del self.active_bots[bot_id]

    # =====================================================
    # REDIS LISTENER
    # =====================================================

    async def listen(self):

        redis = get_redis()
        pubsub = redis.pubsub()
        await pubsub.subscribe("bot_events")

        async for message in pubsub.listen():

            if message["type"] != "message":
                continue

            data = json.loads(message["data"])
            event = data["event"]
            bot_id = data["bot_id"]

            if event == "start":
                await self.start_bot(bot_id)

            elif event == "stop":
                await self.stop_bot(bot_id)

    async def run(self):
        await self.listen()


if __name__ == "__main__":
    service = BotRunnerService()
    asyncio.run(service.run())