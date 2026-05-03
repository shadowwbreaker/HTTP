# app/runner/manager.py

import asyncio
from typing import Dict
from sqlalchemy import select
from app.models.bot import Bot, BotStatus


class BotRunnerManager:

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.runners = {}
        return cls._instance

    async def start_bot(self, bot_id: int, db_factory):

        if bot_id in self.runners:
            return

        from app.runner.bot_runner import BotRunner

        runner = BotRunner(bot_id, db_factory)
        self.runners[bot_id] = runner

        await runner.start()

    async def stop_bot(self, bot_id: int):

        runner = self.runners.get(bot_id)

        if runner:
            await runner.stop()
            del self.runners[bot_id]

    async def restore_active_bots(self, db_factory):
        """
        Автоподнятие активных ботов при старте сервера
        """

        async with db_factory() as db:
            result = await db.execute(
                select(Bot).where(Bot.status == BotStatus.ACTIVE)
            )
            bots = result.scalars().all()

        for bot in bots:
            await self.start_bot(bot.id, db_factory)

    async def shutdown(self):
        """
        Graceful shutdown
        """
        for bot_id in list(self.runners.keys()):
            await self.stop_bot(bot_id)