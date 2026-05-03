# backend/core/retry/retry_engine.py

import asyncio
import random
import time
from typing import Callable, Awaitable, Tuple, Type, Any, Optional

from core.logging import get_logger
from core.config import settings


logger = get_logger(__name__)


class RetryExhausted(Exception):
    pass


class RetryEngine:

    def __init__(
        self,
        max_attempts: int = 5,
        base_delay: float = 0.5,
        max_delay: float = 10.0,
        timeout: Optional[float] = None,
    ):
        self.max_attempts = max_attempts
        self.base_delay = base_delay
        self.max_delay = max_delay
        self.timeout = timeout

    async def execute(
        self,
        operation: Callable[[], Awaitable[Any]],
        retry_on: Tuple[Type[Exception], ...],
        operation_name: str = "operation",
        circuit_breaker: Optional[Any] = None,
    ) -> Any:

        attempt = 0
        start_time = time.monotonic()

        while True:
            try:
                if self.timeout:
                    return await asyncio.wait_for(operation(), timeout=self.timeout)
                return await operation()

            except retry_on as exc:

                attempt += 1

                if circuit_breaker:
                    circuit_breaker.record_failure()

                if attempt >= self.max_attempts:
                    logger.error(
                        "Retry exhausted",
                        extra={
                            "operation": operation_name,
                            "attempts": attempt,
                            "error": str(exc),
                        },
                    )
                    raise RetryExhausted(
                        f"{operation_name} failed after {attempt} attempts"
                    ) from exc

                delay = self._compute_backoff(attempt)

                logger.warning(
                    "Retrying operation",
                    extra={
                        "operation": operation_name,
                        "attempt": attempt,
                        "delay": delay,
                        "error": str(exc),
                    },
                )

                await asyncio.sleep(delay)

            except Exception:
                # Fatal error, no retry
                raise

    def _compute_backoff(self, attempt: int) -> float:
        """
        Exponential backoff with Full Jitter (AWS strategy)
        """
        exp = min(self.base_delay * (2 ** attempt), self.max_delay)
        return random.uniform(0, exp)