from sqlalchemy import select
from app.db.models.position import Position


class SnapshotService:

    def __init__(self, db):
        self.db = db

    async def snapshot_positions(self):

        result = await self.db.execute(
            select(Position)
        )

        positions = result.scalars().all()

        snapshot = []

        for p in positions:
            snapshot.append({
                "user_id": p.user_id,
                "symbol": p.symbol,
                "quantity": str(p.quantity),
                "entry_price": str(p.entry_price),
                "side": p.side.value,
            })

        return snapshot