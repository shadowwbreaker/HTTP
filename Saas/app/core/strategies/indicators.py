from collections import deque


class EMA:

    def __init__(self, period: int):

        self.period = period
        self.multiplier = 2 / (period + 1)
        self.value = None

    def update(self, price: float):

        if self.value is None:
            self.value = price
        else:
            self.value = (
                price - self.value
            ) * self.multiplier + self.value

        return self.value


class ATR:

    def __init__(self, period: int):

        self.period = period
        self.tr_values = deque(maxlen=period)
        self.prev_close = None

    def update(self, high: float, low: float, close: float):

        if self.prev_close is None:
            tr = high - low
        else:
            tr = max(
                high - low,
                abs(high - self.prev_close),
                abs(low - self.prev_close)
            )

        self.tr_values.append(tr)

        self.prev_close = close

        if len(self.tr_values) < self.period:
            return None

        return sum(self.tr_values) / len(self.tr_values)