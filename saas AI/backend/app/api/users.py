from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.db.user_model import User

router = APIRouter()


@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return {
        "id": str(current_user.id),
        "email": current_user.email,
        "credits": current_user.credits,
        "created_at": current_user.created_at,
    }