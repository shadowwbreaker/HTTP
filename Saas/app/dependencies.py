from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import JWTError

from app.db.session import get_db
from app.security import decode_token
from app.models.user import User
from app.models.subscription import Subscription
from app.models.user_security import UserSecurity
from app.models.two_factor import TwoFactor
from app.models.login_attempt import LoginAttempt
from app.models.risk_event import RiskEvent

from app.services.account_lock_service import is_account_locked
from app.services.risk_engine import calculate_user_risk_score

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


# ==========================================================
# BASE: Get Current User (JWT Only)
# ==========================================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
    )

    try:
        payload = decode_token(token)
        user_id: int = payload.get("sub")

        if user_id is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == int(user_id)).first()

    if not user:
        raise credentials_exception

    return user


# ==========================================================
# ACTIVE + VERIFIED + NOT LOCKED
# ==========================================================

def get_current_active_user(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:

    # -------------------------
    # Account blocked
    # -------------------------
    if current_user.is_blocked:
        raise HTTPException(
            status_code=403,
            detail="Account is blocked",
        )

    # -------------------------
    # Email verification
    # -------------------------
    if not current_user.is_email_verified:
        raise HTTPException(
            status_code=403,
            detail="Email not verified",
        )

    # -------------------------
    # Account lock check
    # -------------------------
    if is_account_locked(db, current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Account temporarily locked",
        )

    # -------------------------
    # Risk score check
    # -------------------------
    ip_address = request.client.host if request.client else None
    risk_score = calculate_user_risk_score(
        db=db,
        user_id=current_user.id,
        ip_address=ip_address
    )

    if risk_score >= 80:
        raise HTTPException(
            status_code=403,
            detail="Access denied due to high risk activity",
        )

    return current_user


# ==========================================================
# TWO FACTOR REQUIRED
# ==========================================================

def require_2fa_verified(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> User:

    two_factor = (
        db.query(TwoFactor)
        .filter(TwoFactor.user_id == current_user.id)
        .first()
    )

    if two_factor and two_factor.is_enabled:
        if not two_factor.is_verified:
            raise HTTPException(
                status_code=403,
                detail="Two-factor authentication required",
            )

    return current_user


# ==========================================================
# PRO SUBSCRIPTION REQUIRED
# ==========================================================

def require_pro_subscription(
    current_user: User = Depends(require_2fa_verified),
    db: Session = Depends(get_db),
) -> User:

    subscription = (
        db.query(Subscription)
        .filter(Subscription.user_id == current_user.id)
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=403,
            detail="Subscription required",
        )

    if not subscription.is_active:
        raise HTTPException(
            status_code=403,
            detail="Subscription inactive",
        )

    if subscription.plan.upper() != "PRO":
        raise HTTPException(
            status_code=403,
            detail="Pro subscription required",
        )

    return current_user


# ==========================================================
# ADMIN ACCESS
# ==========================================================

def require_admin(
    current_user: User = Depends(require_2fa_verified),
) -> User:

    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admin access required",
        )

    return current_user
