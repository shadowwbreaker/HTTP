from decimal import Decimal
from app.core.positions.enums import PositionSide


class PositionCalculator:

    @staticmethod
    def weighted_avg_price(old_qty, old_price, new_qty, new_price):
        total_cost = (old_qty * old_price) + (new_qty * new_price)
        return total_cost / (old_qty + new_qty)

    @staticmethod
    def realized_pnl(
        side: PositionSide,
        entry_price: Decimal,
        exit_price: Decimal,
        quantity: Decimal,
    ):

        if side == PositionSide.LONG:
            return (exit_price - entry_price) * quantity

        if side == PositionSide.SHORT:
            return (entry_price - exit_price) * quantity

    @staticmethod
    def unrealized_pnl(
        side: PositionSide,
        entry_price: Decimal,
        mark_price: Decimal,
        quantity: Decimal,
    ):

        if side == PositionSide.LONG:
            return (mark_price - entry_price) * quantity

        if side == PositionSide.SHORT:
            return (entry_price - mark_price) * quantity