from typing import List
from .base import BaseStrategy


class GridStrategy(BaseStrategy):
    """
    Простая Grid стратегия:
    - Покупает при падении на step
    - Продаёт при росте на step
    """

    def __init__(self, config: dict):
        super().__init__(config)
        self.step = config.get("step", 100)
        self.last_price = None
        self.position = None  # None | "long"

    async def generate_signal(self, prices: List[float]) -> str:

        if not prices:
            return "hold"

        price = prices[-1]

        if self.last_price is None:
            self.last_price = price
            return "hold"

        # Нет позиции → ищем вход
        if self.position is None:
            if price <= self.last_price - self.step:
                self.position = "long"
                self.last_price = price
                return "buy"

        # Есть позиция → ищем выход
        elif self.position == "long":
            if price >= self.last_price + self.step:
                self.position = None
                self.last_price = price
                return "sell"

        return "hold"
