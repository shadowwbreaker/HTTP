# backend/workers/worker_lifecycle.py

import asyncio

from core.lifecycle.shutdown_manager import ShutdownManager
from core.logging import get_logger


logger = get_logger(__name__)


class WorkerLifecycle:

    def __init__(self, shutdown_manager: ShutdownManager):
        self.shutdown_manager = shutdown_manager
        self._running = False

    async def start(self, worker_loop):
        self._running = True

        task = asyncio.create_task(worker_loop())
        self.shutdown_manager.track_task(task)

        await self.shutdown_manager.wait()

        self._running = False
        logger.info("Worker lifecycle stopped")