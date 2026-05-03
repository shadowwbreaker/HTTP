from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.bot import Bot
from app.models.exchange_account import ExchangeAccount
from app.schemas.bot import BotCreate, BotResponse
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.services.bot_engine import BotEngine

router = APIRouter(prefix="/bots", tags=["Bots"])

engine = BotEngine()


# ==========================================================
# CREATE BOT
# ==========================================================

@router.post("/", response_model=BotResponse)
async def create_bot(
    bot_data: BotCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # Проверяем exchange account
    result = await db.execute(
        select(ExchangeAccount).where(
            ExchangeAccount.id == bot_data.exchange_account_id,
            ExchangeAccount.user_id == current_user.id
        )
    )
    exchange_account = result.scalar_one_or_none()

    if not exchange_account:
        raise HTTPException(
            status_code=404,
            detail="Exchange account not found"
        )

    new_bot = Bot(
        user_id=current_user.id,
        exchange_account_id=bot_data.exchange_account_id,
        name=bot_data.name,
        strategy=bot_data.strategy,
        risk_level=bot_data.risk_level,
        investment_amount=bot_data.investment_amount,
        is_active=False
    )

    db.add(new_bot)
    await db.commit()
    await db.refresh(new_bot)

    return new_bot


# ==========================================================
# GET USER BOTS
# ==========================================================

@router.get("/", response_model=list[BotResponse])
async def get_my_bots(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Bot).where(Bot.user_id == current_user.id)
    )

    return result.scalars().all()


# ==========================================================
# START BOT
# ==========================================================

@router.post("/{bot_id}/start")
async def start_bot(
    bot_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Bot).where(
            Bot.id == bot_id,
            Bot.user_id == current_user.id
        )
    )

    bot = result.scalar_one_or_none()

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    if bot.is_active:
        raise HTTPException(status_code=400, detail="Bot already running")

    bot.is_active = True
    await db.commit()

    await engine.start_bot(bot.id)

    return {"status": "started"}


# ==========================================================
# STOP BOT
# ==========================================================

@router.post("/{bot_id}/stop")
async def stop_bot(
    bot_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Bot).where(
            Bot.id == bot_id,
            Bot.user_id == current_user.id
        )
    )

    bot = result.scalar_one_or_none()

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    if not bot.is_active:
        raise HTTPException(status_code=400, detail="Bot already stopped")

    bot.is_active = False
    await db.commit()

    await engine.stop_bot(bot.id)

    return {"status": "stopped"}


# ==========================================================
# DELETE BOT
# ==========================================================

@router.delete("/{bot_id}")
async def delete_bot(
    bot_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Bot).where(
            Bot.id == bot_id,
            Bot.user_id == current_user.id
        )
    )

    bot = result.scalar_one_or_none()

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    await engine.stop_bot(bot.id)

    await db.delete(bot)
    await db.commit()

    return {"status": "deleted"}
