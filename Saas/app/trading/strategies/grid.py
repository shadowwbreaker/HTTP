import logging
from decimal import Decimal
from typing import Dict, Any

from app.trading.strategies.base import StrategyBase

logger = logging.getLogger("strategy_grid")


class GridStrategy(StrategyBase):
    """
    Classic grid trading strategy.

    Logic:
    - Build price grid
    - Buy when price drops to grid level
    - Sell when price rises to next grid level
    """

    def __init__(self, symbol: str, config: Dict[str, Any]):

        super().__init__(symbol, config)

        self.lower_price = Decimal(str(config["lower_price"]))
        self.upper_price = Decimal(str(config["upper_price"]))
        self.grid_levels = int(config["grid_levels"])
        self.order_size = Decimal(str(config["order_size"]))

        self.grid_step: Decimal | None = None
        self.grid: list[Decimal] = []

        self.active_buys: set[Decimal] = set()

        self._build_grid()

    # ==========================================================
    # CONFIG
    # ==========================================================

    def _validate_config(self):

        required = [
            "lower_price",
            "upper_price",
            "grid_levels",
            "order_size",
        ]

        for field in required:
            if field not in self.config:
                raise ValueError(f"Missing config field: {field}")

    # ==========================================================
    # GRID BUILD
    # ==========================================================

    def _build_grid(self):

        price_range = self.upper_price - self.lower_price

        self.grid_step = price_range / Decimal(self.grid_levels)

        self.grid = []

        for i in range(self.grid_levels + 1):
            level = self.lower_price + (self.grid_step * i)
            self.grid.append(level)

        logger.info(f"Grid built {self.grid}")

    # ==========================================================
    # TICK
    # ==========================================================

    async def on_tick(self, price: Decimal):

        if price < self.lower_price or price > self.upper_price:
            return

        await self._check_buy_levels(price)
        await self._check_sell_levels(price)

    # ==========================================================
    # BUY
    # ==========================================================

    async def _check_buy_levels(self, price: Decimal):

        for level in self.grid:

            if price <= level and level not in self.active_buys:

                await self.buy(self.order_size)

                self.active_buys.add(level)

                logger.info(
                    f"Grid buy bot={self.bot_id} level={level}"
                )

                break

    # ==========================================================
    # SELL
    # ==========================================================

    async def _check_sell_levels(self, price: Decimal):

        for level in list(self.active_buys):

            target = level + self.grid_step

            if price >= target:

                await self.sell(self.order_size)

                self.active_buys.remove(level)

                logger.info(
                    f"Grid sell bot={self.bot_id} level={level}"
                )

                break