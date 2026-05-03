from fastapi import APIRouter, Depends, HTTPException
from app.services.exchange_key_service import ExchangeKeyService
from app.db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/exchange-accounts", tags=["exchange_accounts"])


@router.post("/")
async def create_account(user=Depends(...), exchange_name: str = "", api_key: str = "", api_secret: str = "", db: AsyncSession = Depends(get_db)):
    account = await ExchangeKeyService.create_exchange_account(db, user.id, exchange_name, api_key, api_secret)
    return {"id": account.id, "exchange_name": account.exchange_name}


@router.get("/")
async def list_accounts(user=Depends(...), db: AsyncSession = Depends(get_db)):
    accounts = await ExchangeKeyService.get_user_accounts(db, user.id)
    return [{"id": acc.id, "exchange_name": acc.exchange_name} for acc in accounts]


@router.delete("/{account_id}")
async def delete_account(account_id: str, user=Depends(...), db: AsyncSession = Depends(get_db)):
    success = await ExchangeKeyService.delete_account(db, account_id)
    if not success:
        raise HTTPException(status_code=404, detail="Account not found")
    return {"status": "deleted"}
