# app/core/position_manager.py

from decimal import Decimal
from sqlalchemy import select
from app.db.models.position import Position


class PositionManager:

    def __init__(self, db):
        self.db = db

    async def get_open_position(self, user_id, bot_id, symbol):
        stmt = select(Position).where(
            Position.user_id == user_id,
            Position.bot_id == bot_id,
            Position.symbol == symbol,
            Position.is_closed == False
        )

        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def apply_trade(
        self,
        user_id,
        bot_id,
        symbol,
        side,
        quantity: Decimal,
        price: Decimal,
    ):
        position = await self.get_open_position(user_id, bot_id, symbol)

        if not position:
            position = Position(
                user_id=user_id,
                bot_id=bot_id,
                symbol=symbol,
                quantity=quantity,
                entry_price=price,
                is_closed=False,
            )
            self.db.add(position)
            await self.db.flush()
            return position

        # если позиция уже есть
        new_qty = position.quantity + quantity if side == "buy" else position.quantity - quantity

        if new_qty == 0:
            position.is_closed = True
            position.quantity = Decimal("0")
        else:
            position.quantity = new_qty

        await self.db.flush()
        return position