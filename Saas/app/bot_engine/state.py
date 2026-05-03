from dataclasses import dataclass

@dataclass
class BotState:
    position: str = None       # 'long' или None
    entry_price: float = None  # цена входа
    trades_today: int = 0      # количество сделок сегодня
    daily_pnl: float = 0       # дневной PnL
