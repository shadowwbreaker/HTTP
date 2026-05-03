from typing import List
from app.strategies.rsi import RSIStrategy
from app.strategies.grid import GridStrategy
from app.services.risk_engine import RiskEngine, RiskException


class TradeExecutor:

    def __init__(self, strategy_type: str, config: dict, balance: float = 10000):

        self.strategy = self._load_strategy(strategy_type, config)
        self.prices: List[float] = []

        self.risk_engine = RiskEngine(balance=balance)

        # Position state
        self.position_open = False
        self.entry_price = None
        self.position_size = 0

        # Risk controls
        self.stop_loss_percent = config.get("stop_loss_percent", 0.02)
        self.take_profit_percent = config.get("take_profit_percent", 0.04)
        self.trailing_percent = config.get("trailing_percent", 0.015)

        self.stop_loss_price = None
        self.take_profit_price = None
        self.trailing_stop_price = None
        self.highest_price = None

    # ---------------------------
    # Strategy Loader
    # ---------------------------

    def _load_strategy(self, strategy_type: str, config: dict):

        if strategy_type == "rsi":
            return RSIStrategy(config)

        if strategy_type == "grid":
            return GridStrategy(config)

        raise ValueError("Unknown strategy")

    # ---------------------------
    # Price Update
    # ---------------------------

    async def on_price_update(self, price: float):

        self.prices.append(price)

        if len(self.prices) > 500:
            self.prices.pop(0)

        if self.position_open:
            await self._manage_open_position(price)

        signal = await self.strategy.generate_signal(self.prices)

        if signal == "buy" and not self.position_open:
            await self._handle_buy(price)

        elif signal == "sell" and self.position_open:
            await self._close_position(price, reason="Strategy signal")

    # ---------------------------
    # Buy
    # ---------------------------

    async def _handle_buy(self, price: float):

        try:
            position_size = self.risk_engine.calculate_position_size(
                self.stop_loss_percent
            )

            await self.risk_engine.validate_trade(position_size)
            await self.risk_engine.register_open_position()

            self.position_open = True
            self.entry_price = price
            self.position_size = position_size

            # Calculate SL/TP
            self.stop_loss_price = price * (1 - self.stop_loss_percent)
            self.take_profit_price = price * (1 + self.take_profit_percent)

            # Trailing
            self.highest_price = price
            self.trailing_stop_price = price * (1 - self.trailing_percent)

            print(f"BUY {position_size:.2f} at {price}")
            print(f"SL: {self.stop_loss_price:.2f} | TP: {self.take_profit_price:.2f}")

        except RiskException as e:
            print(f"Trade blocked by Risk Engine: {e}")

    # ---------------------------
    # Manage Open Position
    # ---------------------------

    async def _manage_open_position(self, price: float):

        # Update highest price for trailing
        if price > self.highest_price:
            self.highest_price = price
            self.trailing_stop_price = self.highest_price * (
                1 - self.trailing_percent
            )

        # Stop Loss
        if price <= self.stop_loss_price:
            await self._close_position(price, reason="Stop Loss")
            return

        # Take Profit
        if price >= self.take_profit_price:
            await self._close_position(price, reason="Take Profit")
            return

        # Trailing Stop
        if price <= self.trailing_stop_price:
            await self._close_position(price, reason="Trailing Stop")
            return

    # ---------------------------
    # Close Position
    # ---------------------------

    async def _close_position(self, price: float, reason: str):

        profit_loss = (price - self.entry_price) * self.position_size

        await self.risk_engine.register_close_position(profit_loss)

        print(f"CLOSE at {price} | Reason: {reason}")
        print(f"PnL: {profit_loss:.2f}")

        self.position_open = False
        self.entry_price = None
        self.position_size = 0

        self.stop_loss_price = None
        self.take_profit_price = None
        self.trailing_stop_price = None
        self.highest_price = None