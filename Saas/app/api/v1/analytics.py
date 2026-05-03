# app/api/v1/analytics.py
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.analytics_service import AnalyticsService
from app.schemas.analytics import BotStats, BotTradeHistory
from app.models.user import User
from app.db.session import get_db
from app.api.dependencies.auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/bots/{bot_id}/stats", response_model=BotStats)
async def bot_stats(
    bot_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await AnalyticsService.bot_stats(db, bot_id)


@router.get("/bots/{bot_id}/trades", response_model=BotTradeHistory)
async def bot_trade_history(
    bot_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    trades = await AnalyticsService.get_trade_history(db, bot_id)
    return BotTradeHistory(trades=trades)
