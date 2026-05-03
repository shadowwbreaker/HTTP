from fastapi import APIRouter, Request, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.payment_service import PaymentService
from app.services.bot_log_service import BotLogService
from app.db.session import get_db
from app.db.models.bot_log import LogType
from app.db.models.user import User
from app.api.dependencies.auth import get_current_user

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/create-checkout-session")
async def create_checkout(
    user: User = Depends(get_current_user),
    plan_id: str = "",
    db: AsyncSession = Depends(get_db)
):
    """
    Создает Stripe Checkout для выбранного плана
    """

    # Временная заглушка плана
    plan = {"id": plan_id, "name": "Test Plan"}

    if not plan_id:
        raise HTTPException(status_code=400, detail="plan_id required")

    try:
        session = PaymentService.create_checkout(
            user,
            plan,
            success_url="https://frontend/success",
            cancel_url="https://frontend/cancel"
        )

        await BotLogService.log(
            db,
            bot_id=None,
            bot_run_id=None,
            log_type=LogType.info,
            message=f"Checkout session created for user {user.email} and plan {plan_id}"
        )

        return {"checkout_url": session.url}

    except Exception as e:
        await BotLogService.log(
            db,
            bot_id=None,
            bot_run_id=None,
            log_type=LogType.error,
            message=f"Stripe checkout error: {e}"
        )

        raise HTTPException(status_code=500, detail="Checkout session creation failed")


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    """
    Обрабатывает Stripe webhook
    """

    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        subscription = PaymentService.handle_webhook(payload, sig_header, db)

        await BotLogService.log(
            db,
            bot_id=None,
            bot_run_id=None,
            log_type=LogType.info,
            message=f"Stripe webhook processed for user_id={subscription.user_id}, plan_id={subscription.plan_id}"
        )

        return {"status": "ok"}

    except Exception as e:
        await BotLogService.log(
            db,
            bot_id=None,
            bot_run_id=None,
            log_type=LogType.error,
            message=f"Stripe webhook error: {e}"
        )

        raise HTTPException(status_code=400, detail=str(e))
