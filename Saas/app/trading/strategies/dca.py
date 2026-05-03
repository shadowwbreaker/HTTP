import logging
from decimal import Decimal
from typing import Dict, Any

from app.trading.strategies.base import StrategyBase


logger = logging.getLogger("strategy_dca")


class DCAStrategy(StrategyBase):
    """
    Dollar Cost Averaging strategy.

    Logic:
    - Open initial position
    - Add orders when price drops by step %
    - Close position when TP reached
    """

    def __init__(self, symbol: str, config: Dict[str, Any]):

        super().__init__(symbol, config)

        self.base_order_size: Decimal = Decimal(str(config["base_order_size"]))
        self.safety_order_size: Decimal = Decimal(str(config["safety_order_size"]))

        self.price_step: Decimal = Decimal(str(config["price_step"])) / Decimal("100")
        self.take_profit: Decimal = Decimal(str(config["take_profit"])) / Decimal("100")

        self.max_orders: int = int(config["max_orders"])

        self.current_orders = 0
        self.avg_price: Decimal | None = None
        self.total_qty = Decimal("0")

        self._last_entry_price: Decimal | None = None

    # ==========================================================
    # CONFIG VALIDATION
    # ==========================================================

    def _validate_config(self):

        required = [
            "base_order_size",
            "safety_order_size",
            "price_step",
            "take_profit",
            "max_orders",
        ]

        for field in required:
            if field not in self.config:
                raise ValueError(f"Missing config field: {field}")

    # ==========================================================
    # MARKET EVENT
    # ==========================================================

    async def on_tick(self, price: Decimal):

        if self.current_orders == 0:
            await self._open_base_order(price)
            return

        await self._check_take_profit(price)
        await self._check_safety_orders(price)

    # ==========================================================
    # BASE ORDER
    # ==========================================================

    async def _open_base_order(self, price: Decimal):

        order = await self.buy(self.base_order_size)

        filled_price = Decimal(order.get("price", price))

        self.total_qty += self.base_order_size
        self.avg_price = filled_price
        self._last_entry_price = filled_price
        self.current_orders = 1

        logger.info(
            f"DCA base order bot={self.bot_id} price={filled_price}"
        )

    # ==========================================================
    # SAFETY ORDERS
    # ==========================================================

    async def _check_safety_orders(self, price: Decimal):

        if self.current_orders >= self.max_orders:
            return

        if not self._last_entry_price:
            return

        target = self._last_entry_price * (Decimal("1") - self.price_step)

        if price <= target:

            order = await self.buy(self.safety_order_size)

            filled_price = Decimal(order.get("price", price))

            self.total_qty += self.safety_order_size

            self.avg_price = (
                (self.avg_price * (self.total_qty - self.safety_order_size))
                + (filled_price * self.safety_order_size)
            ) / self.total_qty

            self._last_entry_price = filled_price
            self.current_orders += 1

            logger.info(
                f"DCA safety order bot={self.bot_id} price={filled_price}"
            )

    # ==========================================================
    # TAKE PROFIT
    # ==========================================================

    async def _check_take_profit(self, price: Decimal):

        if not self.avg_price:
            return

        tp_price = self.avg_price * (Decimal("1") + self.take_profit)

        if price >= tp_price:

            await self.sell(self.total_qty)

            logger.info(
                f"DCA TP hit bot={self.bot_id} price={price}"
            )

            self._reset()

    # ==========================================================
    # RESET STATE
    # ==========================================================

    def _reset(self):

        self.current_orders = 0
        self.avg_price = None
        self.total_qty = Decimal("0")
        self._last_entry_price = None