import asyncio
from collections import defaultdict
from typing import Dict, Set, Callable, Awaitable

from core.logging import get_logger

logger = get_logger(__name__)


class MarketEventBus:

    def __init__(self):

        self.subscribers: Dict[str, Set[Callable]] = defaultdict(set)

        self.lock = asyncio.Lock()

    async def subscribe(self, symbol: str, handler: Callable[[dict], Awaitable]):

        async with self.lock:

            self.subscribers[symbol].add(handler)

            logger.info(
                f"Market subscription added symbol={symbol}"
            )

    async def unsubscribe(self, symbol: str, handler):

        async with self.lock:

            if symbol in self.subscribers:

                self.subscribers[symbol].discard(handler)

                if not self.subscribers[symbol]:

                    del self.subscribers[symbol]

    async def publish(self, symbol: str, market_data: dict):

        handlers = self.subscribers.get(symbol)

        if not handlers:
            return

        tasks = []

        for handler in handlers:

            tasks.append(
                asyncio.create_task(handler(market_data))
            )

        if tasks:

            await asyncio.gather(
                *tasks,
                return_exceptions=True
            )


market_event_bus = MarketEventBus()