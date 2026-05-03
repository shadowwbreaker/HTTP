from core.orders.fsm import OrderFSM
from core.orders.enums import OrderStatus
from core.orders.partial_fill import apply_partial_fill


class OrderService:

    def __init__(self, repository):
        self.repository = repository

    async def create(self, order):
        OrderFSM.transition(order, OrderStatus.VALIDATED)
        return await self.repository.save(order)

    async def mark_sent(self, order):
        OrderFSM.transition(order, OrderStatus.SENT)
        return await self.repository.save(order)

    async def apply_fill(self, order, fill_qty, fill_price):
        apply_partial_fill(order, fill_qty, fill_price)

        if order.filled_quantity < order.quantity:
            OrderFSM.transition(order, OrderStatus.PARTIALLY_FILLED)
        else:
            OrderFSM.transition(order, OrderStatus.FILLED)

        return await self.repository.save(order)

    async def request_cancel(self, order):
        OrderFSM.transition(order, OrderStatus.CANCEL_REQUESTED)
        return await self.repository.save(order)

    async def mark_cancelled(self, order):
        OrderFSM.transition(order, OrderStatus.CANCELLED)
        return await self.repository.save(order)