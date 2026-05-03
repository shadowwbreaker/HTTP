from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.schemas.job_schema import CreateJobRequest, JobResponse
from app.api.deps_extended import check_generation_allowed, check_file_safe
from app.db.session import SessionLocal
from app.services.generation_service import create_generation_job
from app.services.credit_service import charge_generation
from app.db.user_model import User

router = APIRouter()

@router.post("/generate", response_model=JobResponse)
async def generate_safe(
    data: CreateJobRequest,
    db: Session = SessionLocal(),
    current_user: User = Depends(check_generation_allowed)
):
    await check_file_safe(data.face_image_url)
    await check_file_safe(data.source_video_url)

    try:
        charge_generation(db, current_user)
    except Exception:
        raise HTTPException(402, "Not enough credits")

    job = create_generation_job(db, current_user.id, data)
    return {
        "id": job.id,
        "status": job.status
    }