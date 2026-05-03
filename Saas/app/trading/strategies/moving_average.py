from collections import deque
from statistics import mean

from app.trading.strategies.base import BaseStrategy
from app.trading.signals.signal import Signal, SignalType


class MovingAverageStrategy(BaseStrategy):

    def __init__(self, symbol: str, config: dict):
        super().__init__(symbol, config)
        self.short_period = config.get("short_period", 9)
        self.long_period = config.get("long_period", 21)

        self.prices = deque(maxlen=self.long_period)

    def on_price(self, price: float) -> Signal:

        self.prices.append(price)

        if len(self.prices) < self.long_period:
            return Signal(SignalType.HOLD)

        short_ma = mean(list(self.prices)[-self.short_period:])
        long_ma = mean(self.prices)

        if short_ma > long_ma:
            return Signal(SignalType.BUY)

        if short_ma < long_ma:
            return Signal(SignalType.SELL)

        return Signal(SignalType.HOLD)