from enum import Enum


class PositionSide(str, Enum):
    LONG = "LONG"
    SHORT = "SHORT"


class MarketType(str, Enum):
    SPOT = "SPOT"
    FUTURES = "FUTURES"