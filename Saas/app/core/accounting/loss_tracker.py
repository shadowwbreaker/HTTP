from sqlalchemy import select
from app.db.models.position import Position
from app.core.positions.calculator import PositionCalculator


class UnrealizedPnLUpdater:

    def __init__(self, db, mark_service):
        self.db = db
        self.mark_service = mark_service

    async def update_all(self):

        result = await self.db.execute(
            select(Position).where(Position.is_closed == False)
        )

        positions = result.scalars().all()

        for position in positions:

            mark_price = await self.mark_service.get_mark_price(
                position.symbol
            )

            position.unrealized_pnl = PositionCalculator.unrealized_pnl(
                position.side,
                position.entry_price,
                mark_price,
                position.quantity,
            )