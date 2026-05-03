import asyncio
from datetime import datetime
from app.services.trade_service import execute_trade, TradeExecutionError
from app.bot_engine.risk import RiskManager
from app.bot_engine.state import BotState
from app.services.bot_service import load_strategy
from app.exchanges.base import BaseExchange
from app.bot_engine.worker_ws import broadcast_bot_state


class BotWorker:
    """
    Асинхронный воркер для одного бота.
    Отвечает за получение тикеров, выполнение стратегии,
    проверку риска, исполнение сделок и обновление состояния.
    """

    def __init__(self, bot, bot_run, exchange: BaseExchange, db, redis):
        self.bot = bot
        self.bot_run = bot_run
        self.exchange = exchange
        self.db = db
        self.redis = redis
        self.state = BotState()
        self.strategy = load_strategy(bot)

    async def run(self):
        """
        Основной цикл воркера:
        - Получение тикеров
        - Решение стратегии
        - Проверка риска
        - Исполнение сделок
        - Обновление состояния
        - Публикация состояния в WebSocket
        """
        while True:
            try:
                ticker = self.exchange.fetch_ticker(self.bot.symbol)
                price = ticker["last"]

                # Получаем решение стратегии
                decision = self.strategy.on_tick({
                    "price": price,
                    "timestamp": datetime.utcnow()
                })

                # Проверка риска
                risk = RiskManager(self.bot.config, self.state)
                if not risk.allow_trade():
                    await asyncio.sleep(5)
                    continue

                # Исполнение ордеров
                if decision == "buy" and risk.allow_entry():
                    await self.execute("buy", price)
                elif decision == "sell" and self.state.position == "long":
                    await self.execute("sell", price)

                # Stop loss / Take profit
                if self.state.position == "long":
                    if risk.should_stop_loss(price) or risk.should_take_profit(price):
                        await self.execute("sell", price)

                # Обновляем Redis
                self.redis.set(f"bot:{self.bot.id}:state", self.state.__dict__)

                # 🔹 WebSocket: отправка live-обновления пользователю
                await broadcast_bot_state(str(self.bot.user_id), self)

                await asyncio.sleep(self.bot.config.get("tick_interval", 5))

            except Exception as e:
                print(f"[BotWorker] Error: {e}")
                await asyncio.sleep(5)

    async def execute(self, side, price):
        """
        Исполнение сделки через сервис trade_service.
        Обновляет BotState и PnL.
        """
        amount = self.bot.config.get("position_size", 0.01)
        try:
            trade = await execute_trade(self.db, self.exchange, self.bot, self.bot_run, side, amount, price)

            if side == "buy":
                self.state.position = "long"
                self.state.entry_price = price
            else:
                pnl = (price - self.state.entry_price) * amount if side == "sell" else 0
                self.state.daily_pnl += pnl
                self.state.position = None
                self.state.entry_price = None

            self.state.trades_today += 1

        except TradeExecutionError as e:
            print(f"[TradeExecutionError] {e}")
