# app/api/v1/payments.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.dependencies.auth import get_current_user
from app.models.user import User
from app.services.stripe_service import StripeService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/create-checkout-session")
async def create_checkout_session(
    plan_name: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Создание Stripe Checkout для подписки
    """
    try:
        session = await StripeService.create_checkout_session(
            user=user,
            plan_name=plan_name,
        )

        await AuditService.log(
            db=db,
            user_id=user.id,
            action="checkout_session_created",
            metadata={"plan": plan_name},
        )

        return {"checkout_url": session.url}

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.post("/webhook")
async def stripe_webhook(
    payload: bytes,
    stripe_signature: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Обработка Stripe webhook
    """
    try:
        subscription = await StripeService.handle_webhook(
            payload=payload,
            sig_header=stripe_signature,
            db=db,
        )

        await AuditService.log(
            db=db,
            user_id=subscription.user_id,
            action="subscription_updated",
            metadata={
                "plan": subscription.plan,
                "status": subscription.active,
            },
        )

        return {"status": "success"}

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
