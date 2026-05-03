from app.strategies.moving_average import MovingAverageStrategy
from app.strategies.rsi import RSIStrategy


class StrategyFactory:

    @staticmethod
    def create(strategy_name: str, config: dict):

        if strategy_name == "moving_average":
            return MovingAverageStrategy(config)

        elif strategy_name == "rsi":
            return RSIStrategy(config)

        else:
            raise ValueError(f"Unknown strategy: {strategy_name}")