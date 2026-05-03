from decimal import Decimal
from app.core.accounting.loss_tracker import LossTracker
from app.db.models.error_log import ErrorLog


class CircuitBreaker:

    MAX_CONSECUTIVE_LOSSES = 5
    MAX_DAILY_LOSS = Decimal("-1000")
    MIN_BALANCE_THRESHOLD = Decimal("100")

    def __init__(self, db):
        self.db = db
        self.loss_tracker = LossTracker(db)

    async def check(self, user_id, bot_id):

        streak = await self.loss_tracker.consecutive_losses(
            user_id, bot_id
        )

        if streak >= self.MAX_CONSECUTIVE_LOSSES:
            await self._trigger(user_id, bot_id, "LOSS_STREAK")

        daily = await self.loss_tracker.daily_loss(
            user_id, bot_id
        )

        if daily <= self.MAX_DAILY_LOSS:
            await self._trigger(user_id, bot_id, "DAILY_LOSS")

    async def _trigger(self, user_id, bot_id, reason):

        log = ErrorLog(
            user_id=user_id,
            bot_id=bot_id,
            error_type="CIRCUIT_BREAKER",
            message=f"Triggered: {reason}",
            severity="critical",
        )

        self.db.add(log)