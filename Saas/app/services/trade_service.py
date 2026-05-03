from app.db.models.trade import Trade
from datetime import datetime


class TradeExecutionError(Exception):
    pass


async def execute_trade(db, exchange, bot, bot_run, side, amount, price=None):
    """
    Выполняет сделку на бирже и сохраняет результат в БД
    """
    try:
        # Создаём ордер на бирже
        order = exchange.create_order(bot.symbol, side, amount, price)
    except Exception as e:
        raise TradeExecutionError(str(e))

    # Сохраняем сделку в БД
    trade = Trade(
        bot_id=bot.id,
        bot_run_id=bot_run.id,
        exchange_trade_id=order["id"],
        side=side,
        price=order.get("price", price),
        amount=order.get("amount", amount),
        fee=order.get("fee", {}).get("cost", 0),
        symbol=bot.symbol,
        executed_at=datetime.utcnow()
    )

    db.add(trade)
    await db.commit()

    return trade
