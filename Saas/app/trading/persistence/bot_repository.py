import logging
from typing import List, Dict, Any
from uuid import UUID

logger = logging.getLogger("bot_repository")


class BotRepository:

    def __init__(self, db):
        self.db = db

    # ==========================================================
    # CREATE
    # ==========================================================

    async def create_bot(
        self,
        bot_id: UUID,
        user_id: UUID,
        strategy: str,
        symbol: str,
        config: Dict[str, Any],
        name: str
    ):

        query = """
        INSERT INTO bots (id, user_id, bot_name, strategy, symbol, config, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'stopped')
        """

        await self.db.execute(
            query,
            bot_id,
            user_id,
            name,
            strategy,
            symbol,
            config
        )

    # ==========================================================
    # STATUS
    # ==========================================================

    async def set_status(self, bot_id: UUID, status: str):

        query = """
        UPDATE bots
        SET status=$2, updated_at=NOW()
        WHERE id=$1
        """

        await self.db.execute(query, bot_id, status)

    # ==========================================================
    # GET
    # ==========================================================

    async def get_bot(self, bot_id: UUID):

        query = "SELECT * FROM bots WHERE id=$1"

        return await self.db.fetchrow(query, bot_id)

    async def get_user_bots(self, user_id: UUID):

        query = "SELECT * FROM bots WHERE user_id=$1"

        return await self.db.fetch(query, user_id)

    # ==========================================================
    # RESTORE
    # ==========================================================

    async def get_active_bots(self) -> List[Dict]:

        query = """
        SELECT * FROM bots
        WHERE status='running'
        """

        return await self.db.fetch(query)

    # ==========================================================
    # DELETE
    # ==========================================================

    async def delete_bot(self, bot_id: UUID):

        query = "DELETE FROM bots WHERE id=$1"

        await self.db.execute(query, bot_id)