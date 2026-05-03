from typing import Dict

from core.bots.bot_runtime import BotRuntime
from core.logging import get_logger

logger = get_logger(__name__)


class BotOrchestrator:

    def __init__(self):

        self.bots: Dict[int, BotRuntime] = {}

    async def start_bot(self, bot):

        if bot.id in self.bots:

            raise ValueError("Bot already running")

        runtime = BotRuntime(bot)

        await runtime.start()

        self.bots[bot.id] = runtime

        return runtime

    async def stop_bot(self, bot_id: int):

        runtime = self.bots.get(bot_id)

        if not runtime:
            return

        await runtime.stop()

        del self.bots[bot_id]

    async def stop_all(self):

        for bot_id in list(self.bots.keys()):

            await self.stop_bot(bot_id)

    def get_bot(self, bot_id: int):

        return self.bots.get(bot_id)


bot_orchestrator = BotOrchestrator()