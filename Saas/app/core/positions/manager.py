from sqlalchemy import select
from decimal import Decimal
from app.db.models.position import Position
from app.core.positions.enums import PositionSide, MarketType
from app.core.positions.calculator import PositionCalculator
from app.core.positions.liquidation import LiquidationEngine


class PositionManager:

    def __init__(self, db):
        self.db = db

    async def apply_trade(
        self,
        user_id,
        bot_id,
        symbol,
        side,
        quantity: Decimal,
        price: Decimal,
        market_type: MarketType = MarketType.SPOT,
        leverage: Decimal = Decimal("1"),
    ):

        result = await self.db.execute(
            select(Position).where(
                Position.user_id == user_id,
                Position.bot_id == bot_id,
                Position.symbol == symbol,
                Position.market_type == market_type,
                Position.is_closed == False,
            )
        )

        position = result.scalar_one_or_none()

        trade_side = (
            PositionSide.LONG if side.upper() == "BUY"
            else PositionSide.SHORT
        )

        if not position:

            position = Position(
                user_id=user_id,
                bot_id=bot_id,
                symbol=symbol,
                market_type=market_type,
                side=trade_side,
                quantity=quantity,
                entry_price=price,
                leverage=leverage,
                margin=(quantity * price) / leverage,
            )

            if market_type == MarketType.FUTURES:
                position.liquidation_price = LiquidationEngine.calculate_liquidation_price(
                    trade_side,
                    price,
                    leverage,
                )

            self.db.add(position)
            await self.db.flush()
            return position

        # --------------------------------------------------
        # SAME SIDE → INCREASE POSITION
        # --------------------------------------------------

        if position.side == trade_side:

            new_avg = PositionCalculator.weighted_avg_price(
                position.quantity,
                position.entry_price,
                quantity,
                price,
            )

            position.quantity += quantity
            position.entry_price = new_avg

            return position

        # --------------------------------------------------
        # OPPOSITE SIDE → CLOSE OR FLIP
        # --------------------------------------------------

        if quantity < position.quantity:

            pnl = PositionCalculator.realized_pnl(
                position.side,
                position.entry_price,
                price,
                quantity,
            )

            position.realized_pnl += pnl
            position.quantity -= quantity

            return position

        # FULL CLOSE
        pnl = PositionCalculator.realized_pnl(
            position.side,
            position.entry_price,
            price,
            position.quantity,
        )

        position.realized_pnl += pnl
        position.quantity = Decimal("0")
        position.is_closed = True

        return position