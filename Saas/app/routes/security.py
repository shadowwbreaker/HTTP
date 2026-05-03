from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.risk_event import RiskEvent
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/security", tags=["Security"])


@router.get("/risk-events")
def get_risk_events(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):

    events = db.query(RiskEvent).filter_by(user_id=current_user.id).order_by(RiskEvent.created_at.desc()).all()

    return [
        {
            "ip": e.ip_address,
            "user_agent": e.user_agent,
            "risk_score": e.risk_score,
            "created_at": e.created_at
        }
        for e in events
    ]
