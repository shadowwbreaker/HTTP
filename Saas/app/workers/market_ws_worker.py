# backend/workers/market_ws_worker.py

import asyncio
from core.exchange.binance_stream import create_market_stream
from core.logging import get_logger
from core.market.market_stream_processor import market_stream_processor


async def handle_trade_message(msg):

    data = {
        "symbol": msg["s"],
        "price": msg["p"],
        "timestamp": msg["T"]
    }

    await market_stream_processor.process_trade(data)

logger = get_logger(__name__)


async def run():

    stream = create_market_stream("BTCUSDT")

    await stream.start()


if __name__ == "__main__":
    asyncio.run(run())