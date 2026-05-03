from decimal import Decimal


class FeeEngine:

    @staticmethod
    def calculate_fee(
        quantity: Decimal,
        price: Decimal,
        fee_rate: Decimal,
    ):
        return quantity * price * fee_rate