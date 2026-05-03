import stripe
from app.config import settings
from app.db.models.subscription import Subscription  # убедись, что файл subscription.py есть
from datetime import datetime, timedelta

# Используем правильный ключ
stripe.api_key = settings.STRIPE_SECRET_KEY


class PaymentService:

    @staticmethod
    def create_checkout(user, plan, success_url, cancel_url):
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "product_data": {"name": plan.name},
                    "unit_amount": int(plan.price_monthly * 100)
                },
                "quantity": 1
            }],
            mode="subscription",
            customer_email=user.email,
            success_url=success_url,
            cancel_url=cancel_url
        )
        return session

    @staticmethod
    def handle_webhook(payload, sig_header, db):
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )

        if event["type"] == "checkout.session.completed":
            session = event["data"]["object"]
            user_email = session["customer_email"]

            sub = Subscription(
                user_id=session["client_reference_id"],  # ID пользователя
                plan_id=session["metadata"]["plan_id"],
                status="active",
                started_at=datetime.utcnow(),
                expires_at=datetime.utcnow() + timedelta(days=30),
                auto_renew=True
            )
            db.add(sub)
            db.commit()
            return sub
