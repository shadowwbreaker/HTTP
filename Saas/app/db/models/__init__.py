from .mixins import TimestampMixin, UUIDPrimaryKeyMixin, SoftDeleteMixin

# Таблицы будут импортироваться здесь
# чтобы Alembic их видел

# from .user import User
# from .bot import Bot
# from .order import Order
# from .trade import Trade
# from .position_snapshot import PositionSnapshot
# from .funding_history import FundingHistory
# from .risk_event import RiskEvent
# from .error_log import ErrorLog
# from .idempotency_key import IdempotencyKey

__all__ = [
    "TimestampMixin",
    "UUIDPrimaryKeyMixin",
    "SoftDeleteMixin",
]