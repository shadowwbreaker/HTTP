from typing import Dict, Type

from core.strategies.base_strategy import BaseStrategy
from core.strategies.dca_strategy import DCAStrategy
from core.strategies.grid_strategy import GridStrategy
from core.strategies.ema_trend_strategy import EMATrendStrategy


class StrategyRegistry:

    _strategies: Dict[str, Type[BaseStrategy]] = {
        "dca": DCAStrategy,
        "grid": GridStrategy,
        "ema_trend": EMATrendStrategy
    }

    @classmethod
    def get(cls, name: str) -> Type[BaseStrategy]:

        if name not in cls._strategies:

            raise ValueError(f"Unknown strategy {name}")

        return cls._strategies[name]