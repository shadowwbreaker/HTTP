# app/tasks/bot_tasks.py

import asyncio
import random
from datetime import datetime
from sqlalchemy import select, func
from app.core.celery_app import celery
from app.core.database import db_factory
from app.models.bot import Bot, BotStatus
from app.models.trade import Trade, TradeSide, TradeStatus
from app.strategies.factory import StrategyFactory


@celery.task(bind=True)
def run_bot(self, bot_id: int):

    asyncio.run(_run_bot_async(bot_id))


async def _run_bot_async(bot_id: int):

    while True:

        await asyncio.sleep(5)

        async with db_factory() as db:

            result = await db.execute(
                select(Bot).where(Bot.id == bot_id)
            )
            bot = result.scalar_one_or_none()

            if not bot or bot.status != BotStatus.ACTIVE:
                break

            strategy = StrategyFactory.create(
                bot.strategy_name,
                bot.strategy_config,
            )

            market_data = _mock_market_data()
            signal = strategy.generate_signal(market_data)

            if signal:
                await _execute_trade(bot, signal, db)

            await db.commit()


async def _execute_trade(bot, signal, db):

    entry_price = random.uniform(90, 110)
    exit_price = entry_price * random.uniform(0.98, 1.02)
    profit = exit_price - entry_price

    trade = Trade(
        bot_id=bot.id,
        side=TradeSide.BUY if signal == "buy" else TradeSide.SELL,
        status=TradeStatus.CLOSED,
        entry_price=entry_price,
        exit_price=exit_price,
        quantity=1,
        profit=profit,
        closed_at=datetime.utcnow(),
    )

    db.add(trade)

    bot.total_trades += 1
    bot.total_profit += profit

    result = await db.execute(
        select(func.count())
        .select_from(Trade)
        .where(Trade.bot_id == bot.id, Trade.profit > 0)
    )

    wins = result.scalar() or 0

    if bot.total_trades > 0:
        bot.win_rate = (wins / bot.total_trades) * 100


def _mock_market_data():
    return {
        "fast_ma": random.uniform(90, 110),
        "slow_ma": random.uniform(90, 110),
        "rsi": random.uniform(10, 90),
    }