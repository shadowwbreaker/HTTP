from pydantic import BaseModel
from uuid import UUID


class GenerationParams(BaseModel):

    resolution: int
    fps: int
    length_seconds: int

    face_strength: float
    identity_preservation: float
    background_replacement: float
    motion_consistency: float
    detail_level: float


class CreateJobRequest(BaseModel):

    prompt: str
    negative_prompt: str

    face_image_url: str
    source_video_url: str

    generation: GenerationParams


class JobResponse(BaseModel):

    id: UUID
    status: str


class JobStatusResponse(BaseModel):

    id: UUID
    status: str
    result_video_url: str | None