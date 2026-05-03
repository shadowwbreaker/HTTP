from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.subscription import Subscription
from app.models.user import User
from app.core.security import get_current_user


def require_pro_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    subscription = db.query(Subscription).filter(
        Subscription.user_id == current_user.id
    ).first()

    if not subscription or subscription.plan != "pro" or subscription.status != "active":
        raise HTTPException(
            status_code=403,
            detail="Active Pro subscription required"
        )

    return True
