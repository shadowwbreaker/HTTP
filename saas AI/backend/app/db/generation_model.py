from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.db.models import Base


class Generation(Base):
    __tablename__ = "generations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id"), nullable=False)

    resolution = Column(Integer, nullable=False)

    fps = Column(Integer, nullable=False)

    length_seconds = Column(Integer, nullable=False)

    face_strength = Column(Float, nullable=False)

    identity_preservation = Column(Float, nullable=False)

    background_replacement = Column(Float, nullable=False)

    motion_consistency = Column(Float, nullable=False)

    detail_level = Column(Float, nullable=False)