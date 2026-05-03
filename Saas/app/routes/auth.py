from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.db.session import get_db
from app.models.user import User
from app.models.security_token import SecurityToken
from app.models.login_history import LoginHistory
from app.models.user_security import UserSecurity
from app.core.security import verify_password
from app.core.security_tokens import create_token_pair, verify_token
from app.services.risk_engine import handle_risk
from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login")
def login(request: Request, email: str, password: str, db: Session = Depends(get_db)):

    ip = request.client.host
    user_agent = request.headers.get("user-agent")

    user = db.query(User).filter(User.email == email).first()

    success = False

    if user and verify_password(password, user.password_hash):

        # 🔥 Risk Engine
        risk_score = handle_risk(db, user.id, ip, user_agent)

        # If account locked by risk engine
        security = db.query(UserSecurity).filter_by(user_id=user.id).first()
        if security and security.is_locked:
            raise HTTPException(status_code=403, detail="Account locked due to suspicious activity")

        access_token, refresh_token, jti = create_token_pair(user.id, ip)

        token_record = SecurityToken(
            user_id=user.id,
            jti=jti,
            refresh_token=refresh_token,
            ip_address=ip,
            user_agent=user_agent,
            expires_at=datetime.utcnow() + timedelta(days=7)
        )

        db.add(token_record)

        db.add(LoginHistory(
            user_id=user.id,
            ip_address=ip,
            user_agent=user_agent,
            success=True
        ))

        db.commit()

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "risk_score": risk_score
        }

    db.add(LoginHistory(
        user_id=user.id if user else None,
        ip_address=ip,
        user_agent=user_agent,
        success=False
    ))
    db.commit()

    raise HTTPException(status_code=400, detail="Invalid credentials")
