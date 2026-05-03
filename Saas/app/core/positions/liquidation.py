from decimal import Decimal
from app.core.positions.enums import PositionSide


class LiquidationEngine:

    @staticmethod
    def calculate_liquidation_price(
        side: PositionSide,
        entry_price: Decimal,
        leverage: Decimal,
        maintenance_margin_rate: Decimal = Decimal("0.005"),
    ):

        if side == PositionSide.LONG:
            return entry_price * (
                1 - (1 / leverage) + maintenance_margin_rate
            )

        if side == PositionSide.SHORT:
            return entry_price * (
                1 + (1 / leverage) - maintenance_margin_rate
            )