from decimal import Decimal


class FundingEngine:

    @staticmethod
    def apply_funding(position, funding_rate: Decimal):

        funding_payment = (
            position.quantity
            * position.entry_price
            * funding_rate
        )

        position.funding_paid += funding_payment
        return funding_payment