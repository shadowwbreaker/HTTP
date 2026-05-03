from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.db.user_model import User
from app.core.security import clerk_auth


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def get_current_user(
    authorization: str = Header(...),
    db: Session = Depends(get_db),
):

    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid auth header")

    token = authorization.split(" ")[1]

    payload = await clerk_auth.verify_token(token)

    clerk_id = payload.get("sub")
    email = payload.get("email")

    if not clerk_id:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.clerk_id == clerk_id).first()

    if not user:

        user = User(
            clerk_id=clerk_id,
            email=email,
            credits=0,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    return user