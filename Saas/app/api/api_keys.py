from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.session import get_db
from app.models.api_key import APIKey
from app.models.user import User
from app.core.security import get_current_user
from app.services.encryption import encrypt_value
from app.services.security_logger import log_security_event
from app.services.audit_service import audit_log
from app.services.exchange_validator import ExchangeValidator


router = APIRouter(prefix="/api-keys", tags=["API Keys"])


class APIKeyCreate(BaseModel):
    exchange: str
    api_key: str
    secret_key: str


class APIKeyResponse(BaseModel):
    id: int
    exchange: str
    created_at: str

    class Config:
        orm_mode = True


@router.get("/", response_model=list[APIKeyResponse])
def get_api_keys(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(APIKey).filter(
        APIKey.user_id == current_user.id
    ).all()


@router.post("/", response_model=APIKeyResponse)
def create_api_key(
    payload: APIKeyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if payload.exchange not in ["binance", "bybit"]:
        raise HTTPException(status_code=400, detail="Unsupported exchange")

    # 🔒 Limit 1 key per exchange
    existing = db.query(APIKey).filter(
        APIKey.user_id == current_user.id,
        APIKey.exchange == payload.exchange
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="API key for this exchange already exists"
        )

    # 🔍 Validate against exchange BEFORE saving
    if payload.exchange == "binance":
        ExchangeValidator.validate_binance(payload.api_key, payload.secret_key)

    if payload.exchange == "bybit":
        ExchangeValidator.validate_bybit(payload.api_key, payload.secret_key)

    encrypted_api_key = encrypt_value(payload.api_key)
    encrypted_secret_key = encrypt_value(payload.secret_key)

    api_key = APIKey(
        user_id=current_user.id,
        exchange=payload.exchange,
        encrypted_api_key=encrypted_api_key,
        encrypted_secret_key=encrypted_secret_key
    )

    db.add(api_key)
    db.commit()
    db.refresh(api_key)

    log_security_event(current_user.id, "API_KEY_CREATED_VALIDATED")

    audit_log(
        db=db,
        user_id=current_user.id,
        entity="api_key",
        entity_id=api_key.id,
        action="create",
        old_value=None,
        new_value={"exchange": payload.exchange}
    )

    return api_key


@router.delete("/{api_key_id}")
def delete_api_key(
    api_key_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    api_key = db.query(APIKey).filter(
        APIKey.id == api_key_id,
        APIKey.user_id == current_user.id
    ).first()

    if not api_key:
        raise HTTPException(status_code=404, detail="API key not found")

    db.delete(api_key)
    db.commit()

    log_security_event(current_user.id, "API_KEY_DELETED")

    audit_log(
        db=db,
        user_id=current_user.id,
        entity="api_key",
        entity_id=api_key_id,
        action="delete",
        old_value={"exchange": api_key.exchange},
        new_value=None
    )

    return {"message": "API key deleted successfully"}
