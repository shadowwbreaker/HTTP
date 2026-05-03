import asyncio
import logging
from decimal import Decimal
from typing import Optional

from app.trading.market.market_data import MarketDataBus
from app.trading.strategies.base import StrategyBase


logger = logging.getLogger("bot_runtime")


class BotRuntime:
    """
    Runtime environment for a single bot.

    Responsibilities:
    - Subscribe to market data
    - Deliver price updates to strategy
    - Manage strategy lifecycle
    - Provide safe shutdown
    """

    def __init__(
        self,
        bot_id: str,
        strategy: StrategyBase,
        market_bus: MarketDataBus,
        engine
    ):

        self.bot_id = bot_id
        self.strategy = strategy
        self.market_bus = market_bus
        self.engine = engine

        self.symbol = strategy.symbol

        self._running = False
        self._task: Optional[asyncio.Task] = None
        self._queue: asyncio.Queue[Decimal] = asyncio.Queue(maxsize=100)

    # ==========================================================
    # LIFECYCLE
    # ==========================================================

    async def start(self):

        if self._running:
            return

        logger.info(f"Starting bot runtime {self.bot_id}")

        await self.strategy.start(self.bot_id, self.engine)

        await self.market_bus.subscribe(
            symbol=self.symbol,
            callback=self._on_price
        )

        self._running = True

        self._task = asyncio.create_task(self._run_loop())

    async def stop(self):

        if not self._running:
            return

        logger.info(f"Stopping bot runtime {self.bot_id}")

        self._running = False

        await self.market_bus.unsubscribe(
            symbol=self.symbol,
            callback=self._on_price
        )

        if self._task:
            self._task.cancel()

            try:
                await self._task
            except asyncio.CancelledError:
                pass

        await self.strategy.stop()

    # ==========================================================
    # MARKET DATA
    # ==========================================================

    async def _on_price(self, price: Decimal):

        if not self._running:
            return

        try:
            self._queue.put_nowait(price)
        except asyncio.QueueFull:
            logger.warning(
                f"Bot {self.bot_id} queue full, dropping price tick"
            )

    # ==========================================================
    # MAIN LOOP
    # ==========================================================

    async def _run_loop(self):

        try:
            while self._running:

                price = await self._queue.get()

                await self.strategy.on_price(price)

        except asyncio.CancelledError:
            pass

        except Exception:
            logger.exception(f"Bot {self.bot_id} runtime failure")

        finally:
            logger.info(f"Bot runtime stopped {self.bot_id}")