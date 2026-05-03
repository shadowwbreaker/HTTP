# app/core/trading_engine.py

from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.core.order_fsm import OrderFSM, OrderState
from app.core.idempotency_service import IdempotencyService
from app.core.risk_engine import RiskEngine
from app.core.position_manager import PositionManager
from app.core.pnl_service import PnLService
from app.core.circuit_breaker import CircuitBreaker

from app.db.models.order import Order
from app.db.models.trade import Trade
from app.db.models.error_log import ErrorLog
from app.core.exchange.precision import PrecisionValidator
from app.core.exchange.metadata_service import SymbolMetadataService


class TradingEngine:

    def __init__(self, db: AsyncSession, exchange_client):
        self.db = db
        self.exchange = exchange_client

        self.idempotency = IdempotencyService(db)
        self.risk = RiskEngine(db)
        self.position_manager = PositionManager(db)
        self.pnl_service = PnLService(db)
        self.circuit_breaker = CircuitBreaker(db)

    # ==========================================================
    # MAIN ENTRYPOINT
    # ==========================================================

    async def place_order(
        self,
        user_id,
        bot_id,
        symbol: str,
        side: str,
        quantity: Decimal,
        price: Decimal | None,
        order_type: str,
        balance: Decimal,
        risk_per_trade: Decimal,
        idempotency_key: str,
    ):

        payload = {
            "symbol": symbol,
            "side": side,
            "quantity": str(quantity),
            "price": str(price) if price else None,
            "order_type": order_type,
        }

        # ------------------------------------------------------
        # 1️⃣ IDEMPOTENCY CHECK
        # ------------------------------------------------------

        existing_response = await self.idempotency.check_or_create(
            user_id=user_id,
            key=idempotency_key,
            scope="order_create",
            payload=payload,
        )

        if existing_response:
            return existing_response

        try:

            # --------------------------------------------------
            # 2️⃣ RISK VALIDATION
            # --------------------------------------------------

            await self.risk.validate_order(
                user_id=user_id,
                bot_id=bot_id,
                balance=balance,
                risk_per_trade=risk_per_trade,
                order_size=quantity,
            )

            # --------------------------------------------------
            # PRECISION VALIDATION
            # --------------------------------------------------

            metadata_service = SymbolMetadataService(self.exchange)
            metadata = await metadata_service.get(symbol)

            quantity, price = PrecisionValidator.normalize_order(
            quantity=quantity,
            price=price,
            metadata=metadata,
            )

            # --------------------------------------------------
            # 3️⃣ CREATE ORDER (CREATED)
            # --------------------------------------------------

            order = Order(
                user_id=user_id,
                bot_id=bot_id,
                symbol=symbol,
                side=side,
                quantity=quantity,
                price=price,
                order_type=order_type,
                status=OrderState.CREATED.value,
                filled_quantity=Decimal("0"),
                avg_fill_price=Decimal("0"),
                version=1,
                created_at=datetime.utcnow(),
            )

            self.db.add(order)
            await self.db.flush()

            # --------------------------------------------------
            # 4️⃣ FSM → VALIDATED
            # --------------------------------------------------

            OrderFSM.validate_transition(order.status, OrderState.VALIDATED.value)
            order.status = OrderState.VALIDATED.value
            order.version += 1

            await self.db.flush()

            # --------------------------------------------------
            # 5️⃣ SEND TO EXCHANGE
            # --------------------------------------------------

            exchange_response = await self.exchange.create_order(
                symbol=symbol,
                side=side,
                quantity=quantity,
                price=price,
                order_type=order_type,
            )

            # --------------------------------------------------
            # 6️⃣ FSM → SENT
            # --------------------------------------------------

            OrderFSM.validate_transition(order.status, OrderState.SENT.value)
            order.status = OrderState.SENT.value
            order.exchange_order_id = exchange_response["order_id"]
            order.version += 1

            await self.db.flush()

            # --------------------------------------------------
            # 7️⃣ HANDLE INITIAL STATUS
            # --------------------------------------------------

            await self._handle_exchange_status(order, exchange_response)

            response = {
                "order_id": str(order.id),
                "exchange_order_id": order.exchange_order_id,
                "status": order.status,
            }

            # --------------------------------------------------
            # 8️⃣ SAVE IDEMPOTENT RESPONSE
            # --------------------------------------------------

            await self.idempotency.save_response(
                user_id=user_id,
                key=idempotency_key,
                scope="order_create",
                response=response,
            )

            await self.db.commit()
            return response

        except Exception as e:
            await self._fail_order_if_exists(locals().get("order"))
            await self._log_error(user_id, bot_id, e)
            await self.db.rollback()
            raise

    # ==========================================================
    # EXCHANGE UPDATE HANDLER (WEBHOOK / WS SAFE)
    # ==========================================================

    async def process_exchange_update(self, exchange_payload: dict):

        result = await self.db.execute(
            select(Order).where(
                Order.exchange_order_id == exchange_payload["order_id"]
            )
        )

        order = result.scalar_one_or_none()
        if not order:
            return

        await self._handle_exchange_status(order, exchange_payload)
        await self.db.commit()

    # ==========================================================
    # CORE STATUS HANDLER
    # ==========================================================

    async def _handle_exchange_status(self, order: Order, data: dict):

        status = data.get("status")

        # ---------------------------
        # PARTIAL FILL
        # ---------------------------

        if status == "partially_filled":

            await self._apply_fill(order, data)

            OrderFSM.validate_transition(
                order.status,
                OrderState.PARTIALLY_FILLED.value,
            )

            order.status = OrderState.PARTIALLY_FILLED.value
            order.version += 1
            return

        # ---------------------------
        # FULL FILL
        # ---------------------------

        if status == "filled":

            await self._apply_fill(order, data)

            OrderFSM.validate_transition(
                order.status,
                OrderState.FILLED.value,
            )

            order.status = OrderState.FILLED.value
            order.version += 1
            return

        # ---------------------------
        # CANCELLED
        # ---------------------------

        if status == "cancelled":

            OrderFSM.validate_transition(
                order.status,
                OrderState.CANCELLED.value,
            )

            order.status = OrderState.CANCELLED.value
            order.version += 1
            return

        # ---------------------------
        # EXPIRED
        # ---------------------------

        if status == "expired":

            OrderFSM.validate_transition(
                order.status,
                OrderState.EXPIRED.value,
            )

            order.status = OrderState.EXPIRED.value
            order.version += 1
            return

    # ==========================================================
    # APPLY PARTIAL / FULL FILL
    # ==========================================================

    async def _apply_fill(self, order: Order, data: dict):

        fill_qty = Decimal(str(data["filled_qty"]))
        fill_price = Decimal(str(data["avg_price"]))
        fee = Decimal(str(data.get("fee", 0)))

        # Idempotent guard
        if order.filled_quantity and order.filled_quantity >= order.quantity:
            return

        # --------------------------------------------------
        # Weighted Average Price
        # --------------------------------------------------

        total_existing = order.avg_fill_price * order.filled_quantity
        total_new = fill_price * fill_qty

        new_total_qty = order.filled_quantity + fill_qty
        new_avg = (total_existing + total_new) / new_total_qty

        order.filled_quantity = new_total_qty
        order.avg_fill_price = new_avg

        # --------------------------------------------------
        # CREATE TRADE RECORD
        # --------------------------------------------------

        trade = Trade(
            user_id=order.user_id,
            bot_id=order.bot_id,
            order_id=order.id,
            symbol=order.symbol,
            side=order.side,
            quantity=fill_qty,
            price=fill_price,
            fee=fee,
        )

        self.db.add(trade)
        await self.db.flush()

        # --------------------------------------------------
        # POSITION UPDATE
        # --------------------------------------------------

        position = await self.position_manager.apply_trade(
            user_id=order.user_id,
            bot_id=order.bot_id,
            symbol=order.symbol,
            side=order.side,
            quantity=fill_qty,
            price=fill_price,
        )

        # --------------------------------------------------
        # IF POSITION CLOSED → CALCULATE PNL
        # --------------------------------------------------

        if position.is_closed:

            pnl = await self.pnl_service.calculate_pnl(
                entry_price=position.entry_price,
                exit_price=fill_price,
                quantity=fill_qty,
                side=order.side,
            )

            await self.pnl_service.check_loss(
                user_id=order.user_id,
                bot_id=order.bot_id,
                pnl=pnl,
            )

            await self.circuit_breaker.check(
                user_id=order.user_id,
                bot_id=order.bot_id,
            )

    # ==========================================================
    # FAIL SAFE
    # ==========================================================

    async def _fail_order_if_exists(self, order: Order | None):

        if not order:
            return

        try:
            OrderFSM.validate_transition(
                order.status,
                OrderState.FAILED.value,
            )
            order.status = OrderState.FAILED.value
            order.version += 1
            await self.db.flush()
        except Exception:
            pass

    # ==========================================================
    # ERROR LOGGER
    # ==========================================================

    async def _log_error(self, user_id, bot_id, error: Exception):

        log = ErrorLog(
            user_id=user_id,
            bot_id=bot_id,
            error_type=error.__class__.__name__,
            message=str(error),
            severity="error",
        )

        self.db.add(log)
        await self.db.flush()