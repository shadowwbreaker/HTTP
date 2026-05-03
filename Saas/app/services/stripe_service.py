import os
import stripe
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.subscription import Subscription


stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

PRICE_ID_PRO = os.getenv("STRIPE_PRICE_ID_PRO")
FRONTEND_URL = os.getenv("FRONTEND_URL")


class StripeService:

    @staticmethod
    def create_checkout_session(user_id: int, email: str):
        try:
            session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                mode="subscription",
                line_items=[{
                    "price": PRICE_ID_PRO,
                    "quantity": 1,
                }],
                success_url=f"{FRONTEND_URL}/dashboard?session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"{FRONTEND_URL}/pricing",
                customer_email=email,
                metadata={
                    "user_id": user_id
                }
            )
            return session.url
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

    @staticmethod
    def handle_subscription_created(db: Session, event):
        subscription_data = event["data"]["object"]

        user_id = subscription_data["metadata"].get("user_id")
        if not user_id:
            return

        sub = db.query(Subscription).filter(
            Subscription.user_id == int(user_id)
        ).first()

        if not sub:
            sub = Subscription(user_id=int(user_id))
            db.add(sub)

        sub.stripe_subscription_id = subscription_data["id"]
        sub.stripe_customer_id = subscription_data["customer"]
        sub.plan = "pro"
        sub.status = subscription_data["status"]
        sub.current_period_end = None

        db.commit()

    @staticmethod
    def handle_subscription_deleted(db: Session, event):
        subscription_data = event["data"]["object"]

        sub = db.query(Subscription).filter(
            Subscription.stripe_subscription_id == subscription_data["id"]
        ).first()

        if sub:
            sub.plan = "free"
            sub.status = "canceled"
            db.commit()
