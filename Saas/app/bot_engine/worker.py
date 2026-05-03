import asyncio
from datetime import datetime
from app.services.trade_service import execute_trade, TradeExecutionError
from app.bot_engine.risk import RiskManager
from app.bot_engine.state import BotState
from app.exchanges.base import BaseExchange
from app.services.bot_log_service import BotLogService
from app.db.models.bot_log import LogType
from app.bot_engine.worker_ws import broadcast_bot_state


class BotWorker:

    def __init__(self, bot, bot_run, exchange: BaseExchange, db, redis):
        self.bot = bot
        self.bot_run = bot_run
        self.exchange = exchange
        self.db = db
        self.redis = redis
        self.state = BotState()

        # Отложенный импорт load_strategy
        from app.services.bot_service import load_strategy
        self.strategy = load_strategy(bot)

    async def run(self):
        """
        Главный цикл работы бота
        """
        while True:
            try:
                ticker = self.exchange.fetch_ticker(self.bot.symbol)
                price = ticker["last"]

                decision = self.strategy.on_tick({
                    "price": price,
                    "timestamp": datetime.utcnow()
                })

                risk = RiskManager(self.bot.config, self.state)
                if not risk.allow_trade():
                    await BotLogService.log(
                        self.db,
                        self.bot.id,
                        self.bot_run.id,
                        LogType.warning,
                        "Trade skipped due to risk limits",
                        price
                    )
                    await asyncio.sleep(5)
                    continue

                if decision == "buy" and risk.allow_entry():
                    await self.execute("buy", price)
                    await BotLogService.log(
                        self.db,
                        self.bot.id,
                        self.bot_run.id,
                        LogType.trade,
                        "Buy executed",
                        price
                    )
                elif decision == "sell" and self.state.position == "long":
                    await self.execute("sell", price)
                    await BotLogService.log(
                        self.db,
                        self.bot.id,
                        self.bot_run.id,
                        LogType.trade,
                        "Sell executed",
                        price
                    )

                if self.state.position == "long":
                    if risk.should_stop_loss(price) or risk.should_take_profit(price):
                        await self.execute("sell", price)
                        await BotLogService.log(
                            self.db,
                            self.bot.id,
                            self.bot_run.id,
                            LogType.warning,
                            "Position closed due to stop-loss/take-profit",
                            price
                        )

                self.redis.set(f"bot:{self.bot.id}:state", self.state.__dict__)
                await broadcast_bot_state(str(self.bot.user_id), self)

                await asyncio.sleep(self.bot.config.get("tick_interval", 5))

            except Exception as e:
                await BotLogService.log(
                    self.db,
                    self.bot.id,
                    self.bot_run.id,
                    LogType.error,
                    f"[BotWorker Error] {e}"
                )
                await asyncio.sleep(5)

    async def execute(self, side, price):
        """
        Исполнение сделки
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
            await BotLogService.log(
                self.db,
                self.bot.id,
                self.bot_run.id,
                LogType.error,
                f"[TradeExecutionError] {e}"
            )
