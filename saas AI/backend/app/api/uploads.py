from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db.user_model import User
from app.schemas.upload_schema import UploadRequest, UploadResponse
from app.services.storage_service import storage_service

router = APIRouter()


ALLOWED_FACE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
}

ALLOWED_VIDEO_TYPES = {
    "video/mp4",
    "video/webm",
}


@router.post("/upload-url", response_model=UploadResponse)
def create_upload_url(
    data: UploadRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    if data.file_type == "face":

        if data.content_type not in ALLOWED_FACE_TYPES:
            raise HTTPException(400, "Invalid face image type")

    if data.file_type == "video":

        if data.content_type not in ALLOWED_VIDEO_TYPES:
            raise HTTPException(400, "Invalid video type")

    result = storage_service.generate_upload_url(
        file_type=data.file_type,
        user_id=str(current_user.id),
    )

    return result