from .base import BaseStrategy

class ManualStrategy(BaseStrategy):
    """
    Ручное управление — всегда 'hold'.
    Используется, если решения принимает пользователь.
    """
    def on_tick(self, market_data: dict) -> str:
        return "hold"
