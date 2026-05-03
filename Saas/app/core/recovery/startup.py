# backend/core/recovery/startup.py

from core.recovery.recovery_engine import RecoveryEngine
from core.exchange.binance_client import BinanceClient
from db.session import async_session
from core.logging import get_logger

logger = get_logger(__name__)


async def startup_recovery():

    async with async_session() as db:

        exchange_client = BinanceClient()

        recovery = RecoveryEngine(db, exchange_client)

        await recovery.run()

        logger.info("System startup recovery completed")