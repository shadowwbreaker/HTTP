import asyncio
import logging

from app.trading.signals.signal import SignalType

logger = logging.getLogger("bot_worker")


class BotWorker:

    def __init__(self, bot_id: str, strategy, trading_engine):
        self.bot_id = bot_id
        self.strategy = strategy
        self.trading_engine = trading_engine
        self._running = False

    async def start(self):
        self._running = True
        logger.info(f"Bot {self.bot_id} started")

    async def stop(self):
        self._running = False
        logger.info(f"Bot {self.bot_id} stopped")

    async def on_price(self, price: float):

        if not self._running:
            return

        signal = self.strategy.on_price(price)

        if signal.type == SignalType.BUY:
            await self.trading_engine.place_order(
                symbol=self.strategy.symbol,
                side="BUY",
                quantity=0.01
            )

        elif signal.type == SignalType.SELL:
            await self.trading_engine.place_order(
                symbol=self.strategy.symbol,
                side="SELL",
                quantity=0.01
            )