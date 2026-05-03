# backend/core/positions/execution_bridge.py

from core.positions.position_engine import PositionEngine


async def process_fill(
    db,
    user_id,
    bot_id,
    symbol,
    side,
    qty,
    price,
    fee
):

    engine = PositionEngine(db)

    if side == "BUY":

        await engine.open_position(
            user_id,
            bot_id,
            symbol,
            qty,
            price,
            fee
        )

    else:

        await engine.close_position(
            user_id,
            bot_id,
            symbol,
            qty,
            price,
            fee
        )