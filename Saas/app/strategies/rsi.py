from typing import Dict, Any
from .base import BaseStrategy


class RSIStrategy(BaseStrategy):

    def generate_signal(self, market_data: Dict[str, Any]) -> str | None:
        """
        market_data пример:
        {
            "rsi": 72
        }
        """

        rsi = market_data.get("rsi")

        if rsi is None:
            return None

        overbought = self.config["overbought"]
        oversold = self.config["oversold"]

        if rsi > overbought:
            return "sell"
        elif rsi < oversold:
            return "buy"

        return None