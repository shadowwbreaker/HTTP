# app/core/risk_engine.py

from decimal import Decimal

from app.db.models.risk_event import RiskEvent


class RiskEngine:

    def __init__(self, db):
        self.db = db

    async def validate_order(
        self,
        user_id,
        bot_id,
        balance: Decimal,
        risk_per_trade: Decimal,
        order_size: Decimal,
    ):
        max_risk_amount = balance * risk_per_trade

        if order_size > max_risk_amount:
            event = RiskEvent(
                user_id=user_id,
                bot_id=bot_id,
                event_type="order_rejected_risk_limit",
                severity="warning",
                description="Order size exceeds allowed risk per trade",
                metadata={
                    "balance": str(balance),
                    "risk_per_trade": str(risk_per_trade),
                    "order_size": str(order_size),
                },
            )

            self.db.add(event)
            await self.db.flush()

            raise ValueError("Risk limit exceeded")