from enum import Enum


class SignalType(str, Enum):
    BUY = "BUY"
    SELL = "SELL"
    HOLD = "HOLD"


class Signal:

    def __init__(self, signal_type: SignalType, confidence: float = 1.0):
        self.type = signal_type
        self.confidence = confidence