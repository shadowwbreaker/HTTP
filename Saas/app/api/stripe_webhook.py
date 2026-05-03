import os
import stripe
from fastapi import APIRouter, Request, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.services.stripe_service import StripeService


router = APIRouter(prefix="/stripe", tags=["Stripe"])

endpoint_secret = os.getenv("STRIPE_WEBHOOK_SECRET")


@router.post("/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, endpoint_secret
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid webhook")

    db: Session = SessionLocal()

    if event["type"] == "customer.subscription.created":
        StripeService.handle_subscription_created(db, event)

    if event["type"] == "customer.subscription.deleted":
        StripeService.handle_subscription_deleted(db, event)

    db.close()

    return {"status": "success"}
