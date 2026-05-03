from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_current_user, get_db
from app.services.rate_limit_service import check_rate_limit
from app.services.moderation_service import check_image_safety

async def check_generation_allowed(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        check_rate_limit(db, current_user)
    except Exception as e:
        raise HTTPException(429, str(e))
    return current_user

async def check_file_safe(file_url: str):
    if not check_image_safety(file_url):
        raise HTTPException(403, "NSFW content detected")
    return True