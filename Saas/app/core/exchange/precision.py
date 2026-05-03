from decimal import Decimal, ROUND_DOWN


class PrecisionValidator:

    @staticmethod
    def round_to_step(value: Decimal, step: Decimal) -> Decimal:
        return (value // step) * step

    @staticmethod
    def round_to_tick(price: Decimal, tick: Decimal) -> Decimal:
        return (price // tick) * tick

    @staticmethod
    def validate_min_qty(qty: Decimal, min_qty: Decimal):
        if qty < min_qty:
            raise ValueError(f"Quantity {qty} below minQty {min_qty}")

    @staticmethod
    def validate_min_notional(
        qty: Decimal,
        price: Decimal,
        min_notional: Decimal,
    ):
        if qty * price < min_notional:
            raise ValueError(
                f"Notional {qty * price} below minNotional {min_notional}"
            )

    @classmethod
    def normalize_order(
        cls,
        quantity: Decimal,
        price: Decimal | None,
        metadata: dict,
    ) -> tuple[Decimal, Decimal | None]:

        step = metadata["step_size"]
        tick = metadata["tick_size"]

        qty = cls.round_to_step(quantity, step)
        cls.validate_min_qty(qty, metadata["min_qty"])

        if price:
            price = cls.round_to_tick(price, tick)
            cls.validate_min_notional(
                qty,
                price,
                metadata["min_notional"],
            )

        return qty, price