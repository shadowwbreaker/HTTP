from datetime import datetime
from sqlalchemy.orm import Session
from app.db.user_model import User
from app.db.job_model import Job

DAILY_LIMIT = 20

def check_rate_limit(db: Session, user: User):
    today = datetime.utcnow().date()
    count = db.query(Job).filter(
        Job.user_id == user.id,
        Job.created_at >= today
    ).count()
    if count >= DAILY_LIMIT:
        raise Exception("Daily generation limit reached")