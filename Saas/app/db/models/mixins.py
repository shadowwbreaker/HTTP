import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime
from sqlalchemy.orm import declared_attr
from sqlalchemy.sql import func

from app.db.types import UUIDType


class UUIDPrimaryKeyMixin:
    @declared_attr
    def id(cls):
        return Column(
            UUIDType(),
            primary_key=True,
            default=uuid.uuid4,
        )


class TimestampMixin:
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class SoftDeleteMixin:
    deleted_at = Column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )