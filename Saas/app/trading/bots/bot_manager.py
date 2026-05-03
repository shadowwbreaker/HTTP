import asyncio
import logging
from typing import Dict, Optional

from app.trading.bots.bot_runtime import BotRuntime
from app.trading.market.market_data import MarketDataBus
from app.trading.strategies.base import StrategyBase


logger = logging.getLogger("bot_manager")


class BotManager:
    """
    Bot orchestration layer.

    Responsibilities:
    - Manage bot lifecycle
    - Enforce limits
    - Maintain bot registry
    - Provide safe start/stop/restart
    """

    def __init__(self, market_bus: MarketDataBus):

        self.market_bus = market_bus

        self._bots: Dict[str, BotRuntime] = {}
        self._lock = asyncio.Lock()

        self._running = True

        # subscription limits (can be overridden by billing layer)
        self.max_bots_per_user = 5

    # ==========================================================
    # CREATE BOT
    # ==========================================================

    async def create_bot(
        self,
        bot_id: str,
        strategy: StrategyBase,
        engine
    ):

        async with self._lock:

            if bot_id in self._bots:
                raise RuntimeError("Bot already exists")

            runtime = BotRuntime(
                bot_id=bot_id,
                strategy=strategy,
                market_bus=self.market_bus,
                engine=engine
            )

            self._bots[bot_id] = runtime

            logger.info(f"Bot created {bot_id}")

    # ==========================================================
    # START BOT
    # ==========================================================

    async def start_bot(self, bot_id: str):

        async with self._lock:

            runtime = self._bots.get(bot_id)

            if not runtime:
                raise RuntimeError("Bot not found")

        await runtime.start()

        logger.info(f"Bot started {bot_id}")

    # ==========================================================
    # STOP BOT
    # ==========================================================

    async def stop_bot(self, bot_id: str):

        async with self._lock:

            runtime = self._bots.get(bot_id)

            if not runtime:
                raise RuntimeError("Bot not found")

        await runtime.stop()

        logger.info(f"Bot stopped {bot_id}")

    # ==========================================================
    # DELETE BOT
    # ==========================================================

    async def delete_bot(self, bot_id: str):

        async with self._lock:

            runtime = self._bots.get(bot_id)

            if not runtime:
                raise RuntimeError("Bot not found")

            await runtime.stop()

            del self._bots[bot_id]

        logger.info(f"Bot deleted {bot_id}")

    # ==========================================================
    # RESTART BOT
    # ==========================================================

    async def restart_bot(self, bot_id: str):

        async with self._lock:

            runtime = self._bots.get(bot_id)

            if not runtime:
                raise RuntimeError("Bot not found")

        await runtime.stop()
        await runtime.start()

        logger.info(f"Bot restarted {bot_id}")

    # ==========================================================
    # STATUS
    # ==========================================================

    def list_bots(self):

        return list(self._bots.keys())

    def bot_exists(self, bot_id: str) -> bool:

        return bot_id in self._bots

    def get_bot(self, bot_id: str) -> Optional[BotRuntime]:

        return self._bots.get(bot_id)

    def bot_count(self) -> int:

        return len(self._bots)

    # ==========================================================
    # GLOBAL CONTROL
    # ==========================================================

    async def stop_all(self):

        logger.warning("Stopping all bots")

        tasks = []

        for bot in list(self._bots.values()):
            tasks.append(bot.stop())

        await asyncio.gather(*tasks, return_exceptions=True)

        logger.info("All bots stopped")

    async def shutdown(self):

        logger.info("BotManager shutdown")

        self._running = False

        await self.stop_all()

        self._bots.clear()

        logger.info("BotManager stopped")