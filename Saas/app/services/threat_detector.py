from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.security_log import SecurityLog
from app.services.security_logger import log_security_event


FAILED_LOGIN_WINDOW_MINUTES = 5
FAILED_LOGIN_THRESHOLD = 5


class ThreatDetector:

    @staticmethod
    def check_failed_logins(db: Session, user_id: int):
        """
        Detect multiple failed login attempts in short time window
        """
        time_window = datetime.utcnow() - timedelta(minutes=FAILED_LOGIN_WINDOW_MINUTES)

        failed_attempts = (
            db.query(func.count(SecurityLog.id))
            .filter(
                SecurityLog.user_id == user_id,
                SecurityLog.action == "LOGIN_FAILED",
                SecurityLog.created_at >= time_window
            )
            .scalar()
        )

        if failed_attempts >= FAILED_LOGIN_THRESHOLD:
            log_security_event(
                user_id=user_id,
                action="SUSPICIOUS_MULTIPLE_FAILED_LOGINS"
            )
            return True

        return False

    @staticmethod
    def check_ip_change(db: Session, user_id: int, current_ip: str):
        """
        Detect login from new IP
        """
        last_ip = (
            db.query(SecurityLog.ip_address)
            .filter(
                SecurityLog.user_id == user_id,
                SecurityLog.action == "LOGIN_SUCCESS"
            )
            .order_by(SecurityLog.created_at.desc())
            .first()
        )

        if last_ip and last_ip[0] != current_ip:
            log_security_event(
                user_id=user_id,
                action="SUSPICIOUS_NEW_IP"
            )
            return True

        return False
