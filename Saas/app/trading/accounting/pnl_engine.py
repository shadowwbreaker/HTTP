from decimal import Decimal


class PnLEngine:

    def __init__(self):
        self.total_realized = Decimal("0")

    def process_fill(self, position_result):
        self.total_realized += position_result.realized_pnl