import abc
from typing import Dict, Any


class BaseStrategy(abc.ABC):

    def __init__(self, bot_id: int, config: Dict[str, Any]):

        self.bot_id = bot_id
        self.config = config

    @abc.abstractmethod
    async def on_start(self):
        pass

    @abc.abstractmethod
    async def on_market_tick(self, market_data: Dict):
        pass

    @abc.abstractmethod
    async def on_order_filled(self, order):
        pass

    @abc.abstractmethod
    async def on_stop(self):
        pass