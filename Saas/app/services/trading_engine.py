import asyncio
import uuid
import math
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.bot import Bot
from app.models.trade import Trade
from app.exchanges.binance.rest import BinanceREST
from app.exchanges.binance.websocket import BinanceWebSocket
from app.exchanges.binance.exceptions import (
    BinanceAPIException,
    BinanceRateLimitException,
)


class TradingEngine:

    def __init__(self, db: AsyncSession, bot: Bot):
        self.db = db
        self.bot = bot
        self.exchange = BinanceREST()
        self.ws = BinanceWebSocket()

        self.current_price = None
        self.position_qty = 0.0
        self.running = True

        # Risk state
        self.start_equity = 0.0
        self.current_equity = 0.0
        self.daily_loss = 0.0
        self.day_start = datetime.utcnow()

        # Idempotency
        self.last_client_order_id = None

    # =====================================================
    # RISK CONTROL
    # =====================================================

    async def update_equity(self):
        account = await self.exchange.get_account_info()

        usdt_balance = next(
            (b for b in account["balances"] if b["asset"] == "USDT"),
            None
        )

        if usdt_balance:
            self.current_equity = float(usdt_balance["free"]) + float(usdt_balance["locked"])

            if self.start_equity == 0:
                self.start_equity = self.current_equity

    def check_daily_reset(self):
        if datetime.utcnow() - self.day_start > timedelta(days=1):
            self.daily_loss = 0
            self.day_start = datetime.utcnow()

    def risk_allowed(self):

        self.check_daily_reset()

        max_daily_loss = self.bot.strategy_config.get("daily_loss_limit", 100)

        if self.daily_loss <= -max_daily_loss:
            return False

        max_drawdown = self.bot.max_drawdown or 20
        drawdown = (self.start_equity - self.current_equity) / self.start_equity * 100 if self.start_equity else 0

        if drawdown >= max_drawdown:
            return False

        return True

    def calculate_position_size(self):

        risk_per_trade = self.bot.risk_per_trade or 1
        risk_amount = self.current_equity * (risk_per_trade / 100)

        qty = risk_amount / self.current_price
        return round(qty, 6)

    # =====================================================
    # POSITION TRACKING
    # =====================================================

    async def sync_position(self):
        orders = await self.exchange.get_open_orders(self.bot.trading_pair)
        if not orders:
            self.position_qty = 0
        else:
            self.position_qty = float(orders[0]["origQty"])

    # =====================================================
    # SAFE ORDER EXECUTION
    # =====================================================

    async def safe_place_order(self, side: str, quantity: float):

        retries = 3

        for attempt in range(retries):
            try:
                client_id = str(uuid.uuid4())
                self.last_client_order_id = client_id

                order = await self.exchange.place_market_order(
                    symbol=self.bot.trading_pair,
                    side=side,
                    quantity=quantity,
                )

                return order

            except BinanceRateLimitException:
                await asyncio.sleep(2)

            except BinanceAPIException as e:
                if attempt == retries - 1:
                    raise e
                await asyncio.sleep(1)

    # =====================================================
    # STRATEGY LOGIC
    # =====================================================

    async def strategy_logic(self):

        await self.update_equity()
        await self.sync_position()

        if not self.risk_allowed():
            return

        if self.position_qty == 0:
            qty = self.calculate_position_size()
            if qty > 0:
                await self.open_position(qty)
        else:
            await self.close_position(self.position_qty)

    # =====================================================
    # OPEN POSITION
    # =====================================================

    async def open_position(self, quantity):

        try:
            order = await self.safe_place_order("BUY", quantity)

            price = float(order["fills"][0]["price"])

            trade = Trade(
                bot_id=self.bot.id,
                side="BUY",
                price=price,
                quantity=quantity,
                status="FILLED",
            )

            self.db.add(trade)
            await self.db.commit()

        except Exception:
            pass

    # =====================================================
    # CLOSE POSITION
    # =====================================================

    async def close_position(self, quantity):

        try:
            order = await self.safe_place_order("SELL", quantity)

            price = float(order["fills"][0]["price"])

            trade = Trade(
                bot_id=self.bot.id,
                side="SELL",
                price=price,
                quantity=quantity,
                status="FILLED",
            )

            self.db.add(trade)
            await self.db.commit()

        except Exception:
            pass

    # =====================================================
    # PRICE HANDLER
    # =====================================================

    async def price_handler(self, data):

        try:
            self.current_price = float(data["c"])
            await self.strategy_logic()
        except Exception:
            pass

    # =====================================================
    # RUN LOOP WITH RECONNECT
    # =====================================================

    async def run(self):

        while self.running:
            try:
                await self.ws.price_stream(
                    symbol=self.bot.trading_pair,
                    handler=self.price_handler
                )
            except Exception:
                await asyncio.sleep(5)  # reconnect delay

    async def stop(self):
        self.running = False
        await self.exchange.client.close()