# backend/core/positions/pnl_service.py

from core.logging import get_logger

logger = get_logger(__name__)


class PnLService:

    @staticmethod
    def calculate_unrealized_pnl(
        position_qty,
        avg_price,
        current_price
    ):

        if position_qty == 0:
            return 0

        pnl = (current_price - avg_price) * position_qty

        return pnl