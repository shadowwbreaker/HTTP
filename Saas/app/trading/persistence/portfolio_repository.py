from uuid import uuid4


class PortfolioRepository:

    def __init__(self, db):
        self.db = db

    async def save_snapshot(
        self,
        user_id,
        equity,
        balance,
        unrealized_pnl
    ):

        query = """
        INSERT INTO portfolio_snapshots (
            id,
            user_id,
            equity,
            balance,
            unrealized_pnl
        )
        VALUES ($1,$2,$3,$4,$5)
        """

        await self.db.execute(
            query,
            uuid4(),
            user_id,
            equity,
            balance,
            unrealized_pnl
        )

    async def get_history(self, user_id):

        query = """
        SELECT *
        FROM portfolio_snapshots
        WHERE user_id=$1
        ORDER BY created_at DESC
        LIMIT 500
        """

        return await self.db.fetch(query, user_id)