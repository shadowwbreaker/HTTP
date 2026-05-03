from sqlalchemy.orm import Session

from app.db.job_model import Job
from app.db.generation_model import Generation
from app.schemas.job_schema import CreateJobRequest
from app.queue.job_queue import enqueue_job


def create_generation_job(
    db: Session,
    user_id,
    data: CreateJobRequest
):

    job = Job(
        user_id=user_id,
        status="queued",
        prompt=data.prompt,
        negative_prompt=data.negative_prompt,
        face_image_url=data.face_image_url,
        source_video_url=data.source_video_url,
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    generation = Generation(
        job_id=job.id,
        resolution=data.generation.resolution,
        fps=data.generation.fps,
        length_seconds=data.generation.length_seconds,
        face_strength=data.generation.face_strength,
        identity_preservation=data.generation.identity_preservation,
        background_replacement=data.generation.background_replacement,
        motion_consistency=data.generation.motion_consistency,
        detail_level=data.generation.detail_level,
    )

    db.add(generation)
    db.commit()

    enqueue_job(str(job.id))

    return job