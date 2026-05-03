# backend/core/lifecycle/shutdown_manager.py

import asyncio
import signal
from typing import Callable, Awaitable, List

from core.logging import get_logger
from core.config import settings


logger = get_logger(__name__)


class ShutdownManager:

    def __init__(self, shutdown_timeout: int = 30):
        self.shutdown_timeout = shutdown_timeout
        self._shutdown_event = asyncio.Event()
        self._cleanup_callbacks: List[Callable[[], Awaitable[None]]] = []
        self._tracked_tasks: List[asyncio.Task] = []
        self._is_shutting_down = False

    # ==============================
    # Public API
    # ==============================

    def register_cleanup(self, callback: Callable[[], Awaitable[None]]):
        self._cleanup_callbacks.append(callback)

    def track_task(self, task: asyncio.Task):
        self._tracked_tasks.append(task)

    def is_shutting_down(self) -> bool:
        return self._is_shutting_down

    async def initiate_shutdown(self):
        if self._is_shutting_down:
            return

        self._is_shutting_down = True
        logger.warning("Shutdown initiated")

        try:
            await asyncio.wait_for(
                self._execute_cleanup(),
                timeout=self.shutdown_timeout,
            )
        except asyncio.TimeoutError:
            logger.error("Shutdown timeout exceeded — forcing termination")

        self._shutdown_event.set()
        logger.warning("Shutdown complete")

    async def wait(self):
        await self._shutdown_event.wait()

    # ==============================
    # Internal
    # ==============================

    async def _execute_cleanup(self):

        logger.info("Draining tracked tasks")

        for task in self._tracked_tasks:
            if not task.done():
                task.cancel()

        await asyncio.gather(*self._tracked_tasks, return_exceptions=True)

        logger.info("Executing cleanup callbacks")

        for callback in self._cleanup_callbacks:
            try:
                await callback()
            except Exception:
                logger.exception("Cleanup callback failed")

    # ==============================
    # Signal Binding
    # ==============================

    def bind_signals(self):

        loop = asyncio.get_running_loop()

        for sig in (signal.SIGTERM, signal.SIGINT):
            loop.add_signal_handler(
                sig,
                lambda s=sig: asyncio.create_task(self.initiate_shutdown()),
            )