import uuid
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.types import TypeDecorator, Numeric
from decimal import Decimal


class UUIDType(TypeDecorator):
    impl = UUID
    cache_ok = True

    def __init__(self):
        super().__init__(as_uuid=True)


class MoneyType(TypeDecorator):
    """
    Decimal(28, 10) для финансовых расчётов.
    Без float.
    """
    impl = Numeric
    cache_ok = True

    def __init__(self):
        super().__init__(precision=28, scale=10, asdecimal=True)

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if not isinstance(value, Decimal):
            return Decimal(str(value))
        return value

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        return Decimal(value)