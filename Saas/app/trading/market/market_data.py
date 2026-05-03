import asyncio
import logging
from collections import defaultdict
from decimal import Decimal
from typing import Dict, Set, AsyncGenerator

logger = logging.getLogger("market_data_bus")


class MarketDataBus:
    """
    Async pub/sub bus for distributing market prices to bots.
    Designed for high fan-out and low latency.
    """

    def __init__(self):

        # symbol -> set of subscriber queues
        self._subscribers: Dict[str, Set[asyncio.Queue]] = defaultdict(set)

        # internal lock
        self._lock = asyncio.Lock()

        # queue size limit to prevent memory explosion
        self._queue_size = 100

    # ==========================================================
    # SUBSCRIBE
    # ==========================================================

    async def subscribe(self, symbol: str) -> AsyncGenerator[Decimal, None]:
        """
        Async generator used by bots to receive prices.
        """

        queue: asyncio.Queue = asyncio.Queue(self._queue_size)

        async with self._lock:
            self._subscribers[symbol].add(queue)

        logger.info(f"Subscriber added {symbol}")

        try:
            while True:
                price = await queue.get()
                yield price

        finally:
            async with self._lock:
                self._subscribers[symbol].discard(queue)

                if not self._subscribers[symbol]:
                    del self._subscribers[symbol]

            logger.info(f"Subscriber removed {symbol}")

    # ==========================================================
    # PUBLISH
    # ==========================================================

    async def publish(self, symbol: str, price: Decimal):
        """
        Broadcast price to all subscribers.
        """

        subscribers = self._subscribers.get(symbol)

        if not subscribers:
            return

        dead = []

        for queue in subscribers:

            try:
                queue.put_nowait(price)

            except asyncio.QueueFull:
                logger.warning(f"Queue overflow for {symbol}")
                dead.append(queue)

        if dead:

            async with self._lock:

                for q in dead:
                    subscribers.discard(q)

                if not subscribers:
                    self._subscribers.pop(symbol, None)

    # ==========================================================
    # STATS
    # ==========================================================

    def subscriber_count(self, symbol: str) -> int:

        subs = self._subscribers.get(symbol)

        if not subs:
            return 0

        return len(subs)

    def total_subscribers(self) -> int:

        total = 0

        for subs in self._subscribers.values():
            total += len(subs)

        return total