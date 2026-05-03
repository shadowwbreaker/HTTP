from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.session import get_db
from app.models.user import User
from app.models.password_reset_token import PasswordResetToken
from app.models.email_verification_token import EmailVerificationToken
from app.services.token_service import TokenService
from app.services.email_service import EmailService
from app.core.security import get_password_hash


router = APIRouter(prefix="/auth", tags=["Auth"])


class EmailRequest(BaseModel):
    email: str


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str


@router.post("/request-password-reset")
def request_password_reset(payload: EmailRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    if not user:
        return {"message": "If the email exists, a reset link was sent"}

    raw_token = TokenService.generate_token()
    token_hash = TokenService.hash_token(raw_token)

    expires_at = datetime.utcnow() + timedelta(minutes=30)

    reset_token = PasswordResetToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expires_at
    )

    db.add(reset_token)
    db.commit()

    EmailService.send_password_reset_email(user.email, raw_token)

    return {"message": "If the email exists, a reset link was sent"}


@router.post("/reset-password")
def reset_password(payload: PasswordResetConfirm, db: Session = Depends(get_db)):
    token_hash = TokenService.hash_token(payload.token)

    token_record = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == token_hash,
        PasswordResetToken.is_used == False
    ).first()

    if not token_record:
        raise HTTPException(status_code=400, detail="Invalid token")

    if token_record.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Token expired")

    user = db.query(User).filter(User.id == token_record.user_id).first()

    user.hashed_password = get_password_hash(payload.new_password)

    token_record.is_used = True

    db.commit()

    return {"message": "Password successfully reset"}


@router.post("/verify-email")
def verify_email(token: str, db: Session = Depends(get_db)):
    token_hash = TokenService.hash_token(token)

    token_record = db.query(EmailVerificationToken).filter(
        EmailVerificationToken.token_hash == token_hash,
        EmailVerificationToken.is_used == False
    ).first()

    if not token_record:
        raise HTTPException(status_code=400, detail="Invalid token")

    if token_record.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Token expired")

    user = db.query(User).filter(User.id == token_record.user_id).first()

    user.is_verified = True
    token_record.is_used = True

    db.commit()

    return {"message": "Email verified successfully"}
