from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models.bot import Bot
from app.models.subscription import Subscription


async def enforce_bot_creation_limits(
    db: AsyncSession,
    subscription: Subscription,
    strategy: str,
    leverage: float,
    capital: float,
):
    plan = subscription.plan

    if not plan:
        raise HTTPException(status_code=403, detail="No plan assigned")

    # 1️⃣ Проверка количества активных ботов
    result = await db.execute(
        select(func.count(Bot.id)).where(
            Bot.user_id == subscription.user_id,
            Bot.is_active == True
        )
    )
    active_bots = result.scalar()

    if active_bots >= plan.max_bots:
        raise HTTPException(
            status_code=403,
            detail="Bot limit reached for your plan"
        )

    # 2️⃣ Проверка стратегии
    allowed = plan.allowed_strategies.split(",")
    if strategy not in allowed:
        raise HTTPException(
            status_code=403,
            detail="Strategy not allowed for your plan"
        )

    # 3️⃣ Проверка leverage
    if leverage > plan.max_leverage:
        raise HTTPException(
            status_code=403,
            detail="Leverage exceeds plan limit"
        )

    # 4️⃣ Проверка капитала
    if capital > plan.max_capital_per_bot:
        raise HTTPException(
            status_code=403,
            detail="Capital exceeds plan limit"
        )
