from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.two_factor import TwoFactorAuth
from app.services.two_factor_service import (
    enable_2fa,
    verify_2fa_code,
    verify_backup_code
)
from app.core.auth import get_current_user

router = APIRouter(prefix="/2fa", tags=["2FA"])


@router.post("/setup")
def setup_2fa(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return enable_2fa(db, current_user.id, current_user.email)


@router.post("/confirm")
def confirm_2fa(code: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):

    two_factor = db.query(TwoFactorAuth).filter_by(user_id=current_user.id).first()
    if not two_factor:
        raise HTTPException(status_code=400, detail="2FA not initialized")

    if not verify_2fa_code(two_factor.secret, code):
        raise HTTPException(status_code=400, detail="Invalid 2FA code")

    two_factor.is_enabled = True
    db.commit()

    return {"message": "2FA enabled successfully"}


@router.post("/disable")
def disable_2fa(code: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):

    two_factor = db.query(TwoFactorAuth).filter_by(user_id=current_user.id).first()
    if not two_factor or not two_factor.is_enabled:
        raise HTTPException(status_code=400, detail="2FA not enabled")

    if not verify_2fa_code(two_factor.secret, code):
        if not verify_backup_code(two_factor, code, db):
            raise HTTPException(status_code=400, detail="Invalid 2FA or backup code")

    db.delete(two_factor)
    db.commit()

    return {"message": "2FA disabled"}
