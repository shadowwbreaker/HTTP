from abc import ABC, abstractmethod


class BaseExchange(ABC):
    def __init__(self, api_key: str, api_secret: str, testnet: bool):
        self.api_key = api_key
        self.api_secret = api_secret
        self.testnet = testnet
        self.client = self._init_client()

    @abstractmethod
    def _init_client(self):
        """Инициализация клиента биржи"""
        pass

    @abstractmethod
    def fetch_balance(self):
        """Получить баланс"""
        pass

    @abstractmethod
    def fetch_ticker(self, symbol: str):
        """Получить цену символа"""
        pass

    @abstractmethod
    def create_order(self, symbol: str, side: str, amount: float, price: float = None):
        """Создать ордер"""
        pass

    @abstractmethod
    def fetch_open_orders(self, symbol: str):
        """Получить открытые ордера"""
        pass
