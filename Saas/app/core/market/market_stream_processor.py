from core.market.market_stream_processor import market_stream_processor


async def handle_trade_message(msg):

    data = {
        "symbol": msg["s"],
        "price": msg["p"],
        "timestamp": msg["T"]
    }

    await market_stream_processor.process_trade(data)