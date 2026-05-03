import asyncio
import logging
from abc import ABC, abstractmethod
from decimal import Decimal
from typing import Dict, Any, Optional

logger = logging.getLogger("strategy")


class StrategyBase(ABC):
    """
    Base class for all trading strategies.

    Responsibilities:
    - Receive market data
    - Maintain internal state
    - Generate trading signals
    - Send signals to trading engine
    """

    def __init__(self, symbol: str, config: Dict[str, Any]):

        self.symbol = symbol
        self.config = config

        self.bot_id: Optional[str] = None
        self.engine = None

        self._running = False

        # strategy statistics
        self.trades = 0
        self.last_price: Optional[Decimal] = None

        self._validate_config()

    # ==========================================================
    # LIFECYCLE
    # ==========================================================

    async def start(self, bot_id: str, engine):

        self.bot_id = bot_id
        self.engine = engine
        self._running = True

        logger.info(f"Strategy started bot={bot_id} symbol={self.symbol}")

    async def stop(self):

        self._running = False

        logger.info(f"Strategy stopped bot={self.bot_id}")

    # ==========================================================
    # MARKET DATA
    # ==========================================================

    async def on_price(self, price: Decimal):

        if not self._running:
            return

        self.last_price = price

        try:
            await self.on_tick(price)
        except Exception:
            logger.exception("Strategy tick error")

    # ==========================================================
    # ORDER HELPERS
    # ==========================================================

    async def buy(self, quantity: Decimal):

        if not self.engine:
            raise RuntimeError("Engine not attached")

        return await self.engine.execute_signal(
            symbol=self.symbol,
            side="BUY",
            quantity=quantity
        )

    async def sell(self, quantity: Decimal):

        if not self.engine:
            raise RuntimeError("Engine not attached")

        return await self.engine.execute_signal(
            symbol=self.symbol,
            side="SELL",
            quantity=quantity
        )

    # ==========================================================
    # ABSTRACTS
    # ==========================================================

    @abstractmethod
    async def on_tick(self, price: Decimal):
        """
        Called on every market price update.
        """
        pass

    @abstractmethod
    def _validate_config(self):
        """
        Validate strategy configuration.
        """
        pass