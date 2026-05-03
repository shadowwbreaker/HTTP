from core.strategies.base_strategy import BaseStrategy
from core.strategies.indicators import EMA
from core.strategies.strategy_utils import execute_order


class EMATrendStrategy(BaseStrategy):

    def __init__(self, bot_id, config):

        super().__init__(bot_id, config)

        self.symbol = config["symbol"]

        self.ema_fast = EMA(config.get("fast_period", 12))
        self.ema_slow = EMA(config.get("slow_period", 26))

        self.position = None

    async def on_start(self):
        pass

    async def on_market_tick(self, market_data):

        price = market_data["price"]

        fast = self.ema_fast.update(price)
        slow = self.ema_slow.update(price)

        if fast is None or slow is None:
            return

        if fast > slow and self.position != "LONG":

            await execute_order(
                bot_id=self.bot_id,
                symbol=self.symbol,
                side="BUY",
                quantity=self.config["order_size"]
            )

            self.position = "LONG"

        elif fast < slow and self.position == "LONG":

            await execute_order(
                bot_id=self.bot_id,
                symbol=self.symbol,
                side="SELL",
                quantity=self.config["order_size"]
            )

            self.position = None

    async def on_order_filled(self, order):
        pass

    async def on_stop(self):
        pass