from datetime import datetime, date
from typing import Optional


class RiskException(Exception):
    pass


class RiskEngine:
    """
    Production Risk Engine

    Контролирует:
    - риск на сделку
    - max позиции
    - дневную просадку
    - max размер позиции
    """

    def __init__(
        self,
        balance: float,
        risk_per_trade: float = 0.02,       # 2%
        max_open_positions: int = 3,
        max_daily_drawdown: float = 0.05,   # 5%
        max_position_size: float = 0.3      # 30% от баланса
    ):
        self.initial_balance = balance
        self.current_balance = balance

        self.risk_per_trade = risk_per_trade
        self.max_open_positions = max_open_positions
        self.max_daily_drawdown = max_daily_drawdown
        self.max_position_size = max_position_size

        self.open_positions = 0
        self.daily_loss = 0.0
        self.current_day = date.today()

    # ---------------------------
    # Public Methods
    # ---------------------------

    async def validate_trade(self, position_size: float) -> None:
        """
        Проверка перед открытием сделки.
        Бросает RiskException если нарушены лимиты.
        """

        self._reset_daily_if_new_day()

        if self.open_positions >= self.max_open_positions:
            raise RiskException("Max open positions reached")

        if position_size > self.current_balance * self.max_position_size:
            raise RiskException("Position size exceeds max allowed")

        if self.daily_loss >= self.initial_balance * self.max_daily_drawdown:
            raise RiskException("Daily drawdown limit reached")

    async def register_open_position(self):
        self.open_positions += 1

    async def register_close_position(self, profit_loss: float):
        self.open_positions = max(0, self.open_positions - 1)
        self.current_balance += profit_loss

        if profit_loss < 0:
            self.daily_loss += abs(profit_loss)

    def calculate_position_size(self, stop_loss_percent: float) -> float:
        """
        Рассчитывает размер позиции по risk %.
        """

        risk_amount = self.current_balance * self.risk_per_trade
        position_size = risk_amount / stop_loss_percent
        return min(position_size, self.current_balance * self.max_position_size)

    # ---------------------------
    # Internal
    # ---------------------------

    def _reset_daily_if_new_day(self):
        today = date.today()
        if today != self.current_day:
            self.daily_loss = 0
            self.current_day = today