from core.logging import get_logger
from trading.engine import TradingEngine
from core.risk.risk_engine_v2 import RiskEngine

logger = get_logger(__name__)


async def execute_order(
    bot_id: int,
    symbol: str,
    side: str,
    quantity: float,
    price=None,
    order_type="MARKET"
):

    risk = RiskEngine()

    allowed = await risk.validate_order(
        bot_id=bot_id,
        symbol=symbol,
        side=side,
        quantity=quantity
    )

    if not allowed:

        logger.warning(f"Risk rejected order bot={bot_id}")

        return None

    order = await TradingEngine.place_order(
        symbol=symbol,
        side=side,
        quantity=quantity,
        price=price,
        order_type=order_type,
        bot_id=bot_id
    )

    return order