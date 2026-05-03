import asyncio
import logging
from typing import Optional
from decimal import Decimal, getcontext
from uuid import uuid4

from app.trading.core.state_machine import OrderStateMachine
from app.trading.core.position_manager import PositionManager
from app.trading.core.idempotency import IdempotencyRegistry
from app.trading.core.precision_loader import PrecisionLoader

from app.trading.risk.circuit_breaker import CircuitBreaker
from app.trading.accounting.pnl_engine import PnLEngine
from app.trading.recovery.cold_start import ColdStartRecovery
from app.trading.exchange.manager import ExchangeManager
from app.trading.logging.order_logger import OrderLogger

from app.trading.market.market_data import MarketDataBus
from app.trading.bots.bot_manager import BotManager

from app.trading.strategies.moving_average import MovingAverageStrategy
from app.trading.strategies.rsi import RSIStrategy
from app.trading.strategies.grid import GridStrategy

from app.trading.persistence.bot_repository import BotRepository
from app.trading.persistence.trade_repository import TradeRepository
from app.trading.persistence.portfolio_repository import PortfolioRepository

from core.orders.order_event_processor import order_event_processor

getcontext().prec = 28

logger = logging.getLogger("trading_engine")


class TradingEngine:

    def __init__(self, db, market_type: str = "spot"):

        self.market_type = market_type.lower()

        # Core
        self.state_machine = OrderStateMachine()
        self.positions = PositionManager()
        self.idempotency = IdempotencyRegistry()

        # Risk
        self.pnl_engine = PnLEngine()
        self.circuit_breaker = CircuitBreaker()

        # Exchange
        self.exchange_manager = ExchangeManager(
            market_type=self.market_type
        )

        self.precision_loader: Optional[PrecisionLoader] = None

        # Recovery
        self.recovery = ColdStartRecovery()

        # Bots
        self.market_bus = MarketDataBus()
        self.bot_manager = BotManager(self.market_bus)

        # Persistence
        self.bot_repository = BotRepository(db)
        self.trade_repository = TradeRepository(db)
        self.portfolio_repository = PortfolioRepository(db)

        # Runtime
        self._running = False
        self._ws_task: Optional[asyncio.Task] = None
        self._lock = asyncio.Lock()

    # ==========================================================
    # LIFECYCLE
    # ==========================================================

    async def start(self):

        if self._running:
            return

        logger.info(f"Starting Trading Engine ({self.market_type})")

        await self.exchange_manager.initialize()

        self.precision_loader = PrecisionLoader(
            self.exchange_manager.client
        )

        await self.precision_loader.load()

        await self.recovery.sync_all(
            positions=self.positions,
            state_machine=self.state_machine,
            exchange=self.exchange_manager.client
        )

        await self.sync_positions()

        # Restore bots
        await self.restore_bots()

        self._running = True

        self._ws_task = asyncio.create_task(
            self._user_stream_loop()
        )

        logger.info("Trading Engine started")

    async def shutdown(self):

        logger.info("Shutting down engine")

        self._running = False

        if self._ws_task:

            self._ws_task.cancel()

            try:
                await self._ws_task
            except asyncio.CancelledError:
                pass

        await self.bot_manager.stop_all()
        await self.exchange_manager.shutdown()

        logger.info("Engine stopped")

    # ==========================================================
    # BOT RESTORE
    # ==========================================================

    async def restore_bots(self):

        bots = await self.bot_repository.get_active_bots()

        for bot in bots:

            strategy_type = bot["strategy"]
            symbol = bot["symbol"]
            config = bot["config"]
            bot_id = str(bot["id"])

            await self.create_bot(
                bot_id=bot_id,
                strategy_type=strategy_type,
                symbol=symbol,
                config=config
            )

            await self.bot_manager.start_bot(bot_id)

        logger.info(f"Restored {len(bots)} bots")

    # ==========================================================
    # BOT MANAGEMENT
    # ==========================================================

    async def create_bot(
        self,
        bot_id: str,
        strategy_type: str,
        symbol: str,
        config: dict
    ):

        if strategy_type == "MA":
            strategy = MovingAverageStrategy(symbol, config)

        elif strategy_type == "RSI":
            strategy = RSIStrategy(symbol, config)

        elif strategy_type == "GRID":
            strategy = GridStrategy(symbol, config)

        else:
            raise ValueError("Unknown strategy")

        await self.bot_manager.create_bot(
            bot_id,
            strategy,
            self
        )

    # ==========================================================
    # SIGNAL EXECUTION
    # ==========================================================

    async def execute_signal(
        self,
        symbol: str,
        side: str,
        quantity: Decimal
    ):

        return await self.place_order(
            symbol=symbol,
            side=side,
            quantity=quantity,
            order_type="MARKET"
        )

    # ==========================================================
    # ORDER PLACEMENT
    # ==========================================================

    async def place_order(
        self,
        symbol: str,
        side: str,
        quantity: Decimal,
        order_type: str = "MARKET",
        price: Optional[Decimal] = None,
        reduce_only: bool = False,
        client_order_id: Optional[str] = None
    ):

        if not self._running:
            raise RuntimeError("Engine not running")

        async with self._lock:

            if client_order_id is None:
                client_order_id = str(uuid4())

            if not self.idempotency.register_once(client_order_id):
                raise RuntimeError("Duplicate order prevented")

            await self.circuit_breaker.evaluate_before_trade()

            filters = self.precision_loader.get(symbol)

            if not filters:
                raise RuntimeError("Precision not loaded")

            quantity, price = self._apply_precision(
                filters,
                quantity,
                price
            )

            payload = {
                "symbol": symbol,
                "side": side,
                "type": order_type,
                "quantity": str(quantity),
                "newClientOrderId": client_order_id
            }

            if price:
                payload["price"] = str(price)

            if self.market_type == "futures":
                payload["reduceOnly"] = reduce_only

            order = await self._retry_api_call(
                self.exchange_manager.client.create_order,
                **payload
            )

            order_id = str(order["orderId"])

            self.state_machine.set_initial(
                order_id,
                client_order_id
            )

            OrderLogger.log_event(order)

            return order

    # ==========================================================
    # WEBSOCKET LOOP
    # ==========================================================

    async def _user_stream_loop(self):

        backoff = 1

        while self._running:

            try:

                await self.exchange_manager.client.user_stream(
                    self.handle_ws_event
                )

                backoff = 1

            except asyncio.CancelledError:
                break

            except Exception:

                logger.exception("WS disconnected")

                await asyncio.sleep(backoff)

                backoff = min(backoff * 2, 30)

    async def handle_ws_event(self, event: dict):

        if not self._running:
            return

        try:

            event_type = event.get("e")

            if event_type == "trade":

                symbol = event["s"]
                price = Decimal(event["p"])

                await self.market_bus.publish(symbol, price)

                return

            if event_type == "executionReport":

                await self._handle_execution_report(event)

            if event_type == "ACCOUNT_UPDATE":

                await self._handle_account_update(event)

        except Exception:

            self.circuit_breaker.register_api_error()
            logger.exception("WS event failed")

    # ==========================================================
    # EXECUTION REPORT
    # ==========================================================

    async def _handle_execution_report(self, event: dict):

        order_id = str(event.get("i"))
        status = event.get("X")
        symbol = event.get("s")
        side = event.get("S")

        filled_qty = Decimal(event.get("l", "0"))
        fill_price = Decimal(event.get("L", "0"))
        fee = Decimal(event.get("n", "0"))

        user_id = event.get("u")
        bot_id = event.get("b")

        self.state_machine.safe_transition(order_id, status)

        if filled_qty > 0:

            result = self.positions.update_from_fill(
                symbol=symbol,
                side=side,
                fill_qty=filled_qty,
                fill_price=fill_price,
                fee=fee
            )

            await self.pnl_engine.process_fill(result)

            await self.circuit_breaker.evaluate_after_trade(
                result.realized_pnl
            )

            await self.trade_repository.save_trade(
                user_id=user_id,
                bot_id=bot_id,
                symbol=symbol,
                side=side,
                quantity=filled_qty,
                price=fill_price,
                fee=fee,
                realized_pnl=result.realized_pnl
            )

        await order_event_processor.process_order_update(event)

        OrderLogger.log_event(event)

    async def _handle_account_update(self, event: dict):

        logger.info("Account update received")

    # ==========================================================
    # POSITION SYNC
    # ==========================================================

    async def sync_positions(self):

        if self.market_type == "spot":

            balances = await self.exchange_manager.client.get_account()
            self.positions.sync_spot(balances)

        else:

            positions = await self.exchange_manager.client.get_positions()
            self.positions.sync_futures(positions)

        logger.info("Positions synced")

    # ==========================================================
    # RETRY
    # ==========================================================

    async def _retry_api_call(self, func, *args, retries=3, **kwargs):

        delay = 1

        for attempt in range(retries):

            try:
                return await func(*args, **kwargs)

            except Exception as e:

                if attempt == retries - 1:
                    raise e

                await asyncio.sleep(delay)

                delay *= 2

    # ==========================================================
    # PRECISION
    # ==========================================================

    def _apply_precision(self, filters, quantity, price):

        step = Decimal(filters["stepSize"])
        tick = Decimal(filters["tickSize"])
        min_qty = Decimal(filters["minQty"])
        min_notional = Decimal(filters["minNotional"])

        qty = (quantity // step) * step

        if qty < min_qty:
            raise ValueError("Below minQty")

        if price:

            prc = (price // tick) * tick

            if qty * prc < min_notional:
                raise ValueError("Below minNotional")

        else:

            prc = None

        return qty, prc