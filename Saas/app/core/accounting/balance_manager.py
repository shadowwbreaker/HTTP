from sqlalchemy import select
from decimal import Decimal
from app.db.models.balance import Balance


class BalanceManager:

    def __init__(self, db):
        self.db = db

    async def get_balance(self, user_id, asset):
        result = await self.db.execute(
            select(Balance).where(
                Balance.user_id == user_id,
                Balance.asset == asset,
            )
        )
        return result.scalar_one_or_none()

    async def update_balance(self, user_id, asset, delta: Decimal):
        balance = await self.get_balance(user_id, asset)

        if not balance:
            balance = Balance(
                user_id=user_id,
                asset=asset,
                total=Decimal("0"),
                locked=Decimal("0"),
                available=Decimal("0"),
            )
            self.db.add(balance)

        balance.total += delta
        balance.available += delta

        return balance

    async def lock_funds(self, user_id, asset, amount: Decimal):
        balance = await self.get_balance(user_id, asset)

        if balance.available < amount:
            raise ValueError("Insufficient balance")

        balance.available -= amount
        balance.locked += amount

    async def unlock_funds(self, user_id, asset, amount: Decimal):
        balance = await self.get_balance(user_id, asset)

        balance.locked -= amount
        balance.available += amount