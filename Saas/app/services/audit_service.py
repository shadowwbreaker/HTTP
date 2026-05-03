from sqlalchemy.orm import Session
from app.models.audit import AuditTrail


def audit_log(
    db: Session,
    user_id: int,
    entity: str,
    entity_id: int,
    action: str,
    old_value: dict = None,
    new_value: dict = None
):
    log = AuditTrail(
        user_id=user_id,
        entity=entity,
        entity_id=entity_id,
        action=action,
        old_value=old_value,
        new_value=new_value
    )

    db.add(log)
    db.commit()
