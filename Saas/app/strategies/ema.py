import numpy as np
from app.strategies.base import BaseStrategy


class EMAStrategy(BaseStrategy):

    async def generate_signal(self, prices):
        short_period = self.config.get("short_period", 9)
        long_period = self.config.get("long_period", 21)

        if len(prices) < long_period:
            return "hold"

        short_ema = self._ema(prices, short_period)
        long_ema = self._ema(prices, long_period)

        if short_ema > long_ema:
            return "buy"
        elif short_ema < long_ema:
            return "sell"

        return "hold"

    def _ema(self, prices, period):
        prices = np.array(prices)
        weights = np.exp(np.linspace(-1., 0., period))
        weights /= weights.sum()
        return np.convolve(prices, weights, mode="valid")[-1]
