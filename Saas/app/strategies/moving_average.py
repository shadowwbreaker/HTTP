from typing import Dict, Any
from .base import BaseStrategy


class MovingAverageStrategy(BaseStrategy):

    def generate_signal(self, market_data: Dict[str, Any]) -> str | None:
        """
        market_data пример:
        {
            "fast_ma": 101,
            "slow_ma": 100
        }
        """

        fast = market_data.get("fast_ma")
        slow = market_data.get("slow_ma")

        if fast is None or slow is None:
            return None

        if fast > slow:
            return "buy"
        elif fast < slow:
            return "sell"

        return None