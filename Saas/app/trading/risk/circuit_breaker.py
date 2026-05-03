from decimal import Decimal


class CircuitBreaker:

    def __init__(self):
        self.api_error_count = 0
        self.consecutive_losses = 0
        self.loss_threshold = 5
        self.api_threshold = 10
        self.min_balance_threshold = Decimal("50")

    def register_api_error(self):
        self.api_error_count += 1
        if self.api_error_count >= self.api_threshold:
            raise Exception("Circuit breaker: API error burst")

    def evaluate_after_trade(self, realized_pnl: Decimal):

        if realized_pnl < 0:
            self.consecutive_losses += 1
        else:
            self.consecutive_losses = 0

        if self.consecutive_losses >= self.loss_threshold:
            raise Exception("Circuit breaker: too many consecutive losses")

    def validate_balance(self, balance: Decimal):
        if balance < self.min_balance_threshold:
            raise Exception("Circuit breaker: balance below threshold")