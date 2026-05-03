from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.db.user_model import User
from app.db.job_model import Job
from app.schemas.job_schema import (
    CreateJobRequest,
    JobResponse,
    JobStatusResponse
)

from app.services.credit_service import charge_generation
from app.services.generation_service import create_generation_job

router = APIRouter()


@router.post("/generate", response_model=JobResponse)
def generate(
    data: CreateJobRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    try:
        charge_generation(db, current_user)
    except Exception:
        raise HTTPException(402, "Not enough credits")

    job = create_generation_job(
        db,
        current_user.id,
        data
    )

    return {
        "id": job.id,
        "status": job.status
    }


@router.get("/job/{job_id}", response_model=JobStatusResponse)
def get_job_status(
    job_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.user_id == current_user.id
    ).first()

    if not job:
        raise HTTPException(404, "Job not found")

    return {
        "id": job.id,
        "status": job.status,
        "result_video_url": job.result_video_url
    }


@router.get("/history")
def history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    jobs = db.query(Job).filter(
        Job.user_id == current_user.id
    ).order_by(
        Job.created_at.desc()
    ).limit(50).all()

    return jobs