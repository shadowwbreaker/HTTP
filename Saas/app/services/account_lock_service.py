from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.user_security import UserSecurity

MAX_FAILED_ATTEMPTS = 5
LOCK_TIME_MINUTES = 15


def get_or_create_security(db: Session, user_id: int) -> UserSecurity:
    security = db.query(UserSecurity).filter_by(user_id=user_id).first()
    if not security:
        security = UserSecurity(user_id=user_id)
        db.add(security)
        db.commit()
        db.refresh(security)
    return security


def register_failed_attempt(db: Session, user_id: int):
    security = get_or_create_security(db, user_id)

    security.failed_login_attempts += 1
    security.last_failed_login = datetime.utcnow()

    if security.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
        security.is_locked = True
        security.locked_until = datetime.utcnow() + timedelta(minutes=LOCK_TIME_MINUTES)

    db.commit()


def reset_failed_attempts(db: Session, user_id: int):
    security = get_or_create_security(db, user_id)

    security.failed_login_attempts = 0
    security.is_locked = False
    security.locked_until = None

    db.commit()


def check_if_locked(db: Session, user_id: int):
    security = get_or_create_security(db, user_id)

    if security.is_locked:
        if security.locked_until and security.locked_until > datetime.utcnow():
            return True, security.locked_until
        else:
            # unlock automatically after time passes
            reset_failed_attempts(db, user_id)
            return False, None

    return False, None
