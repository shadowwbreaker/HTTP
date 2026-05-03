# backend/core/exchange/ws_handlers.py

from core.logging import get_logger

logger = get_logger(__name__)


def market_data_handler(data):

    if "topic" not in data:
        return

    topic = data["topic"]

    if topic.startswith("kline"):
        handle_kline(data)

    elif topic.startswith("ticker"):
        handle_ticker(data)


def handle_kline(data):
    logger.debug(f"Kline update {data}")


def handle_ticker(data):
    logger.debug(f"Ticker update {data}")