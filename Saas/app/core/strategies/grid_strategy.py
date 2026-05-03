from core.strategies.base_strategy import BaseStrategy
from core.strategies.strategy_utils import execute_order


class GridStrategy(BaseStrategy):

    def __init__(self, bot_id, config):

        super().__init__(bot_id, config)

        self.symbol = config["symbol"]
        self.upper = config["upper"]
        self.lower = config["lower"]
        self.grid_count = config["grid_count"]
        self.order_size = config["order_size"]

        self.grid_levels = []

    async def on_start(self):

        step = (self.upper - self.lower) / self.grid_count

        for i in range(self.grid_count):

            price = self.lower + step * i

            self.grid_levels.append(price)

    async def on_market_tick(self, market_data):

        price = market_data["price"]

        for level in self.grid_levels:

            if abs(price - level) / level < 0.002:

                await execute_order(
                    bot_id=self.bot_id,
                    symbol=self.symbol,
                    side="BUY",
                    quantity=self.order_size
                )

    async def on_order_filled(self, order):
        pass

    async def on_stop(self):
        pass