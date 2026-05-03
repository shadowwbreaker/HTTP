from app.core.exchange.spot_adapter import SpotExchangeAdapter
from app.core.exchange.futures_adapter import FuturesExchangeAdapter


class ExchangeFactory:

    def __init__(self):
        self._default = None

    def get_default(self):

        if not self._default:
            # here you inject real exchange client
            client = self._create_client()
            self._default = SpotExchangeAdapter(client)

        return self._default

    def _create_client(self):
        raise NotImplementedError("Inject real exchange client")