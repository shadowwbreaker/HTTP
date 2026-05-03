from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.session import UserSession
from app.core.security import get_current_user
from app.models.user import User
from app.services.security_logger import log_security_event

router = APIRouter(prefix="/sessions", tags=["Sessions"])


@router.get("/")
def get_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sessions = db.query(UserSession).filter(
        UserSession.user_id == current_user.id,
        UserSession.is_active == True
    ).all()

    return sessions


@router.delete("/{session_id}")
def terminate_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(UserSession).filter(
        UserSession.id == session_id,
        UserSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.is_active = False
    db.commit()

    log_security_event(current_user.id, "SESSION_TERMINATED")

    return {"message": "Session terminated"}


@router.delete("/all")
def terminate_all_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(UserSession).filter(
        UserSession.user_id == current_user.id
    ).update({"is_active": False})

    db.commit()

    log_security_event(current_user.id, "ALL_SESSIONS_TERMINATED")

    return {"message": "All sessions terminated"}
