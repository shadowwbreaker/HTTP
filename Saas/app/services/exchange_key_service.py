from app.db.models.exchange_account import ExchangeAccount
from app.db.session import AsyncSession

class ExchangeKeyService:

    @staticmethod
    async def create_exchange_account(db: AsyncSession, user_id, exchange_name, api_key, api_secret):
        account = ExchangeAccount(
            user_id=user_id,
            exchange_name=exchange_name
        )
        account.set_keys(api_key, api_secret)
        db.add(account)
        await db.commit()
        await db.refresh(account)
        return account

    @staticmethod
    async def get_user_accounts(db: AsyncSession, user_id):
        result = await db.execute(
            "SELECT * FROM exchange_accounts WHERE user_id=:uid", {"uid": str(user_id)}
        )
        accounts = result.scalars().all()
        return accounts

    @staticmethod
    async def delete_account(db: AsyncSession, account_id):
        result = await db.execute(
            "SELECT * FROM exchange_accounts WHERE id=:aid", {"aid": str(account_id)}
        )
        account = result.scalar_one_or_none()
        if account:
            await db.delete(account)
            await db.commit()
            return True
        return False
