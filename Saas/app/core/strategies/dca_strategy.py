from core.strategies.base_strategy import BaseStrategy
from core.strategies.strategy_utils import execute_order
from core.logging import get_logger

logger = get_logger(__name__)


class DCAStrategy(BaseStrategy):

    def __init__(self, bot_id, config):

        super().__init__(bot_id, config)

        self.symbol = config["symbol"]
        self.step = config["step_percent"]
        self.order_size = config["order_size"]
        self.max_orders = config["max_orders"]

        self.last_buy_price = None
        self.orders_count = 0

    async def on_start(self):

        logger.info(f"DCA bot {self.bot_id} started")

    async def on_market_tick(self, market_data):

        price = market_data["price"]

        if self.last_buy_price is None:

            await self.buy(price)
            return

        drop = (
            (self.last_buy_price - price)
            / self.last_buy_price
        ) * 100

        if drop >= self.step and self.orders_count < self.max_orders:

            await self.buy(price)

    async def buy(self, price):

        order = await execute_order(
            bot_id=self.bot_id,
            symbol=self.symbol,
            side="BUY",
            quantity=self.order_size
        )

        if order:

            self.last_buy_price = price
            self.orders_count += 1

            logger.info(f"DCA buy {price}")

    async def on_order_filled(self, order):
        pass

    async def on_stop(self):

        logger.info(f"DCA bot {self.bot_id} stopped")