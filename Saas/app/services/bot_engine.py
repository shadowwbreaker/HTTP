import asyncio
from typing import Dict

from app.services.trade_executor import execute_trade


class BotEngine:

    def __init__(self):
        self.active_bots: Dict[int, asyncio.Task] = {}

    async def start_bot(self, bot_id: int):
        if bot_id in self.active_bots:
            return

        task = asyncio.create_task(self.run_bot(bot_id))
        self.active_bots[bot_id] = task

    async def stop_bot(self, bot_id: int):
        task = self.active_bots.get(bot_id)

        if task:
            task.cancel()
            del self.active_bots[bot_id]

    async def run_bot(self, bot_id: int):
        try:
            while True:
                await execute_trade(bot_id)
                await asyncio.sleep(10)  # интервал стратегии

        except asyncio.CancelledError:
            print(f"Bot {bot_id} stopped")
