from sqlalchemy import select
from app.db.models.position import Position


class PositionReconciler:

    def __init__(self, db, exchange):
        self.db = db
        self.exchange = exchange

    async def reconcile_positions(self, user_id):

        exchange_positions = await self.exchange.get_positions()

        result = await self.db.execute(
            select(Position).where(
                Position.user_id == user_id,
                Position.is_closed == False,
            )
        )

        db_positions = result.scalars().all()

        exchange_map = {
            p["symbol"]: p for p in exchange_positions
        }

        for db_pos in db_positions:

            if db_pos.symbol not in exchange_map:
                db_pos.is_closed = True
                continue

            ex_pos = exchange_map[db_pos.symbol]

            db_pos.quantity = ex_pos["quantity"]
            db_pos.entry_price = ex_pos["entry_price"]