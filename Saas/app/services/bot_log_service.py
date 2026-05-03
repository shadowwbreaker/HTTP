from app.db.models.bot_log import BotLog, LogType
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

class BotLogService:

    @staticmethod
    async def log(db: AsyncSession, bot_id, bot_run_id=None, log_type: LogType = LogType.info, message: str = "", price: float = None):
        log_entry = BotLog(
            bot_id=bot_id,
            bot_run_id=bot_run_id,
            log_type=log_type,
            message=message,
            price=price,
            timestamp=datetime.utcnow()
        )
        db.add(log_entry)
        await db.commit()
