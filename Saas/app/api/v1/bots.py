# app/api/v1/bots.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.bot import BotCreate, BotOut, BotStartResponse
from app.services.bot_service import create_bot, start_bot, get_user_bots
from app.db.session import get_db
from app.models.user import User
from app.api.dependencies.auth import get_current_user

router = APIRouter(prefix="/bots", tags=["bots"])


@router.post("/", response_model=BotOut)
async def create_new_bot(
    bot_data: BotCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not getattr(user, "subscription_active", True):
        raise HTTPException(status_code=403, detail="Active subscription required")
    bot = await create_bot(db, bot_data.dict(), user)
    return bot


@router.get("/", response_model=List[BotOut])
async def list_user_bots(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await get_user_bots(db, user.id)


@router.post("/{bot_id}/start", response_model=BotStartResponse)
async def start_existing_bot(
    bot_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    bot_run = await start_bot(db, bot_id, user)
    return BotStartResponse(bot_run_id=bot_run.id)
