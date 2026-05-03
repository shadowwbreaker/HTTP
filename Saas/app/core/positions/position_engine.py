# backend/core/positions/position_engine.py

from models.positions import Position
from core.logging import get_logger
from sqlalchemy.ext.asyncio import AsyncSession

logger = get_logger(__name__)


class PositionEngine:

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_position(
        self,
        user_id: int,
        bot_id: int,
        symbol: str
    ):

        result = await self.db.execute(
            """
            SELECT * FROM positions
            WHERE user_id=:user_id
            AND bot_id=:bot_id
            AND symbol=:symbol
            """,
            {
                "user_id": user_id,
                "bot_id": bot_id,
                "symbol": symbol
            }
        )

        return result.fetchone()

    async def open_position(
        self,
        user_id: int,
        bot_id: int,
        symbol: str,
        qty: float,
        price: float,
        fee: float
    ):

        result = await self.db.execute(
            """
            SELECT * FROM positions
            WHERE user_id=:user_id
            AND bot_id=:bot_id
            AND symbol=:symbol
            """,
            {
                "user_id": user_id,
                "bot_id": bot_id,
                "symbol": symbol
            }
        )

        position = result.fetchone()

        if not position:

            position = Position(
                user_id=user_id,
                bot_id=bot_id,
                symbol=symbol,
                quantity=qty,
                avg_entry_price=price,
                fees_paid=fee
            )

            self.db.add(position)

        else:

            total_qty = position.quantity + qty

            total_value = (
                position.avg_entry_price * position.quantity
                + price * qty
            )

            position.avg_entry_price = total_value / total_qty

            position.quantity = total_qty

            position.fees_paid += fee

        await self.db.commit()

        logger.info(f"Position updated {symbol}")

    async def close_position(
        self,
        user_id: int,
        bot_id: int,
        symbol: str,
        qty: float,
        price: float,
        fee: float
    ):

        result = await self.db.execute(
            """
            SELECT * FROM positions
            WHERE user_id=:user_id
            AND bot_id=:bot_id
            AND symbol=:symbol
            """,
            {
                "user_id": user_id,
                "bot_id": bot_id,
                "symbol": symbol
            }
        )

        position = result.fetchone()

        if not position:
            raise ValueError("Position not found")

        realized = (price - position.avg_entry_price) * qty

        position.quantity -= qty

        position.realized_pnl += realized

        position.fees_paid += fee

        if position.quantity <= 0:

            position.quantity = 0

            position.avg_entry_price = 0

        await self.db.commit()

        logger.info(f"Position closed {symbol}")