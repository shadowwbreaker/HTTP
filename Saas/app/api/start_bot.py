from fastapi import APIRouter, Depends

from db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession

from db.models.bot import Bot
from core.bots.bot_orchestrator import bot_orchestrator

router = APIRouter()


@router.post("/{bot_id}/start")
async def start_bot(bot_id: int, db: AsyncSession = Depends(get_db)):

    bot = await db.get(Bot, bot_id)

    if not bot:
        raise ValueError("Bot not found")

    runtime = await bot_orchestrator.start_bot(bot)

    return {
        "status": "started",
        "bot_id": bot_id,
        "state": runtime.state
    }