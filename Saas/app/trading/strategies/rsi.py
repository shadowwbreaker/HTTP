from collections import deque

from app.trading.strategies.base import BaseStrategy
from app.trading.signals.signal import Signal, SignalType


class RSIStrategy(BaseStrategy):

    def __init__(self, symbol: str, config: dict):
        super().__init__(symbol, config)
        self.period = config.get("period", 14)
        self.prices = deque(maxlen=self.period + 1)

    def on_price(self, price: float) -> Signal:

        self.prices.append(price)

        if len(self.prices) < self.period + 1:
            return Signal(SignalType.HOLD)

        gains = []
        losses = []

        for i in range(1, len(self.prices)):
            delta = self.prices[i] - self.prices[i - 1]
            if delta > 0:
                gains.append(delta)
            else:
                losses.append(abs(delta))

        avg_gain = sum(gains) / self.period if gains else 0
        avg_loss = sum(losses) / self.period if losses else 0

        if avg_loss == 0:
            return Signal(SignalType.BUY)

        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))

        if rsi > 70:
            return Signal(SignalType.SELL)
        if rsi < 30:
            return Signal(SignalType.BUY)

        return Signal(SignalType.HOLD)