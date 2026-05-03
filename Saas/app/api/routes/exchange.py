# backend/api/routes/exchange.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from core.exchange.key_manager import ExchangeKeyManager
from models.exchange_keys import ExchangeKey
from db.session import get_db
from core.auth.dependencies import get_current_user
from schemas.exchange import AddExchangeKeyRequest

router = APIRouter(prefix="/exchange", tags=["exchange"])


@router.post("/add-key")
async def add_exchange_key(
    payload: AddExchangeKeyRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user)
):

    encrypted_key, encrypted_secret = ExchangeKeyManager.encrypt_keys(
        payload.api_key,
        payload.api_secret
    )

    key = ExchangeKey(
        user_id=user.id,
        exchange=payload.exchange,
        encrypted_api_key=encrypted_key,
        encrypted_api_secret=encrypted_secret
    )

    db.add(key)
    await db.commit()

    return {"status": "key added"}