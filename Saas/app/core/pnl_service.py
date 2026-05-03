# app/core/pnl_service.py

from decimal import Decimal
from app.db.models.risk_event import RiskEvent


class PnLService:

    def __init__(self, db):
        self.db = db

    async def calculate_pnl(self, entry_price: Decimal, exit_price: Decimal, quantity: Decimal, side: str):

        if side == "buy":
            return (exit_price - entry_price) * quantity
        else:
            return (entry_price - exit_price) * quantity

    async def check_loss(self, user_id, bot_id, pnl: Decimal):

        if pnl < 0:
            event = RiskEvent(
                user_id=user_id,
                bot_id=bot_id,
                event_type="loss_trade",
                severity="info",
                description=f"Trade closed with loss: {pnl}",
                metadata={"pnl": str(pnl)},
            )
            self.db.add(event)
            await self.db.flush()