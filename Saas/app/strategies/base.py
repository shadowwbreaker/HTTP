from abc import ABC, abstractmethod
from typing import Dict, Any


class BaseStrategy(ABC):

    def __init__(self, config: Dict[str, Any]):
        self.config = config

    @abstractmethod
    def generate_signal(self, market_data: Dict[str, Any]) -> str | None:
        """
        Возвращает:
        - "buy"
        - "sell"
        - None
        """
        pass