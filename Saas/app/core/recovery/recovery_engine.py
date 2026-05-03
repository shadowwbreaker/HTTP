# backend/core/recovery/recovery_engine.py

from sqlalchemy.ext.asyncio import AsyncSession
from core.logging import get_logger
from models.orders import Order
from models.positions import Position
from core.orders.order_state import OrderState

logger = get_logger(__name__)


class RecoveryEngine:

    def __init__(self, db: AsyncSession, exchange_client):
        self.db = db
        self.exchange_client = exchange_client

    async def run(self):

        logger.info("Starting system recovery")

        await self.recover_orders()

        await self.recover_positions()

        logger.info("Recovery completed")

    async def recover_orders(self):

        logger.info("Recovering open orders")

        result = await self.db.execute(
            """
            SELECT * FROM orders
            WHERE status NOT IN ('FILLED','CANCELLED','FAILED')
            """
        )

        orders = result.fetchall()

        for order in orders:

            try:

                exchange_order = await self.exchange_client.get_order(
                    order.exchange_order_id
                )

                if not exchange_order:

                    logger.warning(
                        f"Order missing on exchange {order.id}"
                    )

                    order.status = OrderState.FAILED

                    continue

                exchange_status = exchange_order["status"]

                if exchange_status == "FILLED":

                    order.status = OrderState.FILLED

                elif exchange_status == "PARTIALLY_FILLED":

                    order.status = OrderState.PARTIALLY_FILLED

                elif exchange_status == "CANCELLED":

                    order.status = OrderState.CANCELLED

            except Exception as e:

                logger.error(f"Recovery error {e}")

        await self.db.commit()

    async def recover_positions(self):

        logger.info("Reconciling positions")

        result = await self.db.execute(
            """
            SELECT * FROM positions
            """
        )

        positions = result.fetchall()

        for position in positions:

            try:

                balance = await self.exchange_client.get_asset_balance(
                    position.symbol.replace("USDT", "")
                )

                if balance is None:
                    continue

                exchange_qty = float(balance["free"])

                if abs(exchange_qty - position.quantity) > 0.00001:

                    logger.warning(
                        f"Position mismatch {position.symbol}"
                    )

                    position.quantity = exchange_qty

            except Exception as e:

                logger.error(f"Position recovery error {e}")

        await self.db.commit()