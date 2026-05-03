import logging
from uuid import uuid4

logger = logging.getLogger("trade_repository")


class TradeRepository:

    def __init__(self, db):
        self.db = db

    # ==========================================================
    # SAVE TRADE
    # ==========================================================

    async def save_trade(
        self,
        user_id,
        bot_id,
        symbol,
        side,
        quantity,
        price,
        fee,
        realized_pnl
    ):

        query = """
        INSERT INTO trades (
            id,
            user_id,
            bot_id,
            symbol,
            side,
            quantity,
            price,
            fee,
            realized_pnl
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        """

        await self.db.execute(
            query,
            uuid4(),
            user_id,
            bot_id,
            symbol,
            side,
            quantity,
            price,
            fee,
            realized_pnl
        )

    # ==========================================================
    # GET BOT TRADES
    # ==========================================================

    async def get_bot_trades(self, bot_id):

        query = """
        SELECT *
        FROM trades
        WHERE bot_id=$1
        ORDER BY created_at DESC
        LIMIT 200
        """

        return await self.db.fetch(query, bot_id)

    # ==========================================================
    # GET USER TRADES
    # ==========================================================

    async def get_user_trades(self, user_id):

        query = """
        SELECT *
        FROM trades
        WHERE user_id=$1
        ORDER BY created_at DESC
        LIMIT 200
        """

        return await self.db.fetch(query, user_id)