# backend/app/services/security_logger.py

from app.models.security_log import SecurityLog
from app.db.session import SessionLocal

def log_security_event(user_id: int, action: str, ip: str = None, user_agent: str = None):
    db = SessionLocal()
    log = SecurityLog(
        user_id=user_id,
        action=action,
        ip_address=ip,
        user_agent=user_agent
    )
    db.add(log)
    db.commit()
    db.close()
