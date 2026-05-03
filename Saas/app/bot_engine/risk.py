class RiskManager:
    def __init__(self, config: dict, state):
        """
        config: словарь с настройками риска бота
        state: объект BotState
        """
        self.cfg = config.get("risk", {})
        self.state = state

    def allow_trade(self) -> bool:
        """Можно ли вообще торговать сегодня (по дневному PnL)?"""
        max_loss = self.cfg.get("max_daily_loss_pct", 100)
        if abs(self.state.daily_pnl) >= max_loss:
            return False
        return True

    def allow_entry(self) -> bool:
        """Можно ли открывать новую сделку по количеству сделок в день"""
        max_trades = self.cfg.get("max_trades_per_day", 100)
        return self.state.trades_today < max_trades

    def allow_position_size(self, amount_pct: float) -> bool:
        """Проверка размера позиции"""
        max_pct = self.cfg.get("max_position_pct", 100)
        return amount_pct <= max_pct

    def should_stop_loss(self, price: float) -> bool:
        """Проверка стоп-лосса"""
        if not self.state.entry_price:
            return False
        loss_pct = (self.state.entry_price - price) / self.state.entry_price * 100
        stop_loss_pct = self.cfg.get("stop_loss_pct", 100)
        return loss_pct >= stop_loss_pct

    def should_take_profit(self, price: float) -> bool:
        """Проверка тейк-профита"""
        if not self.state.entry_price:
            return False
        profit_pct = (price - self.state.entry_price) / self.state.entry_price * 100
        take_profit_pct = self.cfg.get("take_profit_pct", 100)
        return profit_pct >= take_profit_pct
