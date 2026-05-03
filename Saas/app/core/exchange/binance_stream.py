# backend/core/exchange/binance_stream.py

from core.exchange.ws_client import WebSocketClient
from core.exchange.ws_handlers import market_data_handler

BINANCE_WS = "wss://stream.binance.com:9443/ws"


def create_market_stream(symbol: str):

    subscriptions = [
        {
            "method": "SUBSCRIBE",
            "params": [
                f"{symbol.lower()}@kline_1m",
                f"{symbol.lower()}@ticker"
            ],
            "id": 1
        }
    ]

    return WebSocketClient(
        url=BINANCE_WS,
        subscriptions=subscriptions,
        message_handler=market_data_handler
    )