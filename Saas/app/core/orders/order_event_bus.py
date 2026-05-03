import asyncio
from collections import defaultdict
from typing import Dict, Set, Callable, Awaitable

from core.logging import get_logger

logger = get_logger(__name__)


class OrderEventBus:

    def __init__(self):

        self.subscribers: Dict[int, Set[Callable]] = defaultdict(set)

        self.lock = asyncio.Lock()

    async def subscribe(self, bot_id: int, handler: Callable[[dict], Awaitable]):

        async with self.lock:

            self.subscribers[bot_id].add(handler)

            logger.info(
                f"Order subscription added bot_id={bot_id}"
            )

    async def unsubscribe(self, bot_id: int, handler):

        async with self.lock:

            if bot_id in self.subscribers:

                self.subscribers[bot_id].discard(handler)

                if not self.subscribers[bot_id]:

                    del self.subscribers[bot_id]

    async def publish(self, bot_id: int, order_event: dict):

        handlers = self.subscribers.get(bot_id)

        if not handlers:
            return

        tasks = []

        for handler in handlers:

            tasks.append(
                asyncio.create_task(handler(order_event))
            )

        if tasks:

            await asyncio.gather(
                *tasks,
                return_exceptions=True
            )


order_event_bus = OrderEventBus()