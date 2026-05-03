from sqlalchemy.orm import Session

from app.db.user_model import User
from app.db.credit_model import CreditTransaction


GENERATION_COST = 1


def charge_generation(db: Session, user: User):

    if user.credits < GENERATION_COST:
        raise Exception("Not enough credits")

    user.credits -= GENERATION_COST

    transaction = CreditTransaction(
        user_id=user.id,
        amount=-GENERATION_COST,
        type="generation",
        description="Video generation",
    )

    db.add(transaction)
    db.commit()
    db.refresh(user)

    return user