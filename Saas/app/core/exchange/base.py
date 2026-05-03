from abc import ABC, abstractmethod
from decimal import Decimal


class BaseExchange(ABC):

    @abstractmethod
    async def get_symbol_metadata(self, symbol: str) -> dict:
        """
        Must return:
        {
            tick_size: Decimal,
            step_size: Decimal,
            min_qty: Decimal,
            min_notional: Decimal,
        }
        """
        pass

    @abstractmethod
    async def create_order(
        self,
        symbol: str,
        side: str,
        quantity: Decimal,
        price: Decimal | None,
        order_type: str,
    ) -> dict:
        pass

    @abstractmethod
    async def cancel_order(self, symbol: str, order_id: str):
        pass