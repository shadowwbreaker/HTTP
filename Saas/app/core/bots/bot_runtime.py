from core.bots.bot_state import BotState, validate_transition
from core.strategies.strategy_registry import StrategyRegistry
from core.market.market_event_bus import market_event_bus
from core.orders.order_event_bus import order_event_bus
from core.logging import get_logger

logger = get_logger(__name__)


class BotRuntime:

    def __init__(self, bot):

        self.bot = bot
        self.state = BotState.CREATED
        self.strategy = None
        self.running = False
        self.symbol = bot.config["symbol"]

    async def start(self):

        validate_transition(self.state, BotState.STARTING)

        self.state = BotState.STARTING

        StrategyClass = StrategyRegistry.get(self.bot.strategy)

        self.strategy = StrategyClass(
            bot_id=self.bot.id,
            config=self.bot.config
        )

        await self.strategy.on_start()

        await market_event_bus.subscribe(
            self.symbol,
            self.on_market_tick
        )

        await order_event_bus.subscribe(
            self.bot.id,
            self.on_order_event
        )

        self.running = True

        self.state = BotState.RUNNING

        logger.info(f"Bot {self.bot.id} running")

    async def on_market_tick(self, market_data):

        if not self.running:
            return

        try:

            await self.strategy.on_market_tick(market_data)

        except Exception as e:

            logger.exception(
                f"Bot {self.bot.id} strategy error {e}"
            )

    async def on_order_event(self, order_event):

        if not self.running:
            return

        try:

            await self.strategy.on_order_filled(order_event)

        except Exception as e:

            logger.exception(
                f"Bot {self.bot.id} order handler error {e}"
            )

    async def stop(self):

        validate_transition(self.state, BotState.STOPPING)

        self.state = BotState.STOPPING

        self.running = False

        await market_event_bus.unsubscribe(
            self.symbol,
            self.on_market_tick
        )

        await order_event_bus.unsubscribe(
            self.bot.id,
            self.on_order_event
        )

        if self.strategy:
            await self.strategy.on_stop()

        self.state = BotState.STOPPED

        logger.info(f"Bot {self.bot.id} stopped")