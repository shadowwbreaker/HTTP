# backend/core/exchange/ws_client.py

import asyncio
import json
import websockets
from typing import Callable, Dict, Any
from core.logging import get_logger

logger = get_logger(__name__)


class WebSocketClient:

    def __init__(
        self,
        url: str,
        subscriptions: list,
        message_handler: Callable[[Dict[str, Any]], None],
        reconnect_delay: int = 5,
    ):
        self.url = url
        self.subscriptions = subscriptions
        self.message_handler = message_handler
        self.reconnect_delay = reconnect_delay

        self._ws = None
        self._running = False

    async def start(self):
        self._running = True

        while self._running:
            try:
                logger.info(f"Connecting to websocket: {self.url}")

                async with websockets.connect(self.url, ping_interval=20, ping_timeout=20) as ws:
                    self._ws = ws

                    await self._subscribe()

                    await self._listen()

            except Exception as e:
                logger.error(f"WebSocket error: {e}")

            logger.warning(f"Reconnecting in {self.reconnect_delay}s")

            await asyncio.sleep(self.reconnect_delay)

    async def stop(self):
        self._running = False

        if self._ws:
            await self._ws.close()

    async def _subscribe(self):
        for sub in self.subscriptions:
            await self._ws.send(json.dumps(sub))

        logger.info("WebSocket subscriptions sent")

    async def _listen(self):

        async for message in self._ws:
            try:
                data = json.loads(message)

                self.message_handler(data)

            except Exception as e:
                logger.error(f"Message handling error: {e}")