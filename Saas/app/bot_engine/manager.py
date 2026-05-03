from typing import Dict
from app.bot_engine.worker import BotWorker


class BotManager:
    def __init__(self):
        self.active_workers: Dict[int, BotWorker] = {}

    async def start_bot(self, bot_id: int):
        if bot_id in self.active_workers:
            return

        worker = BotWorker(bot_id=bot_id)
        self.active_workers[bot_id] = worker
        await worker.start()

    async def stop_bot(self, bot_id: int):
        worker = self.active_workers.get(bot_id)
        if not worker:
            return

        await worker.stop()
        del self.active_workers[bot_id]

    async def restore_bots(self, bot_ids: list[int]):
        for bot_id in bot_ids:
            try:
                await self.start_bot(bot_id)
            except Exception as e:
                print(f"Failed to restore bot {bot_id}: {e}")


bot_manager = BotManager()
