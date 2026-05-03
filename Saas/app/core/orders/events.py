class OrderEventProcessor:

    def __init__(self, order_service, repository):
        self.order_service = order_service
        self.repository = repository

    async def handle_exchange_update(self, payload: dict):

        order_id = payload["order_id"]
        status = payload["status"]
        fill_qty = payload.get("fill_qty")
        fill_price = payload.get("fill_price")

        order = await self.repository.get(order_id)

        if not order:
            return

        if fill_qty:
            await self.order_service.apply_fill(
                order,
                fill_qty,
                fill_price
            )

        if status == "CANCELLED":
            await self.order_service.mark_cancelled(order)