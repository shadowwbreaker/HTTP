import hmac
import hashlib
import time
import requests
from fastapi import HTTPException


BINANCE_BASE_URL = "https://api.binance.com"
BYBIT_BASE_URL = "https://api.bybit.com"


class ExchangeValidator:

    @staticmethod
    def validate_binance(api_key: str, secret_key: str):
        """
        Validate Binance API key:
        - Check connectivity
        - Check permissions
        - Withdrawal must be disabled
        """

        timestamp = int(time.time() * 1000)
        query_string = f"timestamp={timestamp}"
        signature = hmac.new(
            secret_key.encode(),
            query_string.encode(),
            hashlib.sha256
        ).hexdigest()

        headers = {"X-MBX-APIKEY": api_key}

        response = requests.get(
            f"{BINANCE_BASE_URL}/sapi/v1/account/apiRestrictions?{query_string}&signature={signature}",
            headers=headers,
            timeout=10
        )

        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Invalid Binance API key")

        data = response.json()

        if not data.get("enableTrading"):
            raise HTTPException(status_code=400, detail="Trading permission required")

        if data.get("enableWithdrawals"):
            raise HTTPException(status_code=400, detail="Withdrawal must be disabled")

        return True

    @staticmethod
    def validate_bybit(api_key: str, secret_key: str):
        """
        Validate Bybit API key:
        - Check permissions
        - Withdrawal must not be allowed
        """

        timestamp = str(int(time.time() * 1000))
        recv_window = "5000"
        query_string = f"api_key={api_key}&recv_window={recv_window}&timestamp={timestamp}"

        signature = hmac.new(
            secret_key.encode(),
            query_string.encode(),
            hashlib.sha256
        ).hexdigest()

        url = f"{BYBIT_BASE_URL}/v5/user/query-api?{query_string}&sign={signature}"

        response = requests.get(url, timeout=10)

        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Invalid Bybit API key")

        data = response.json()

        if data.get("retCode") != 0:
            raise HTTPException(status_code=400, detail="Invalid Bybit API key")

        permissions = data["result"]["permissions"]

        if "ContractTrade" not in permissions and "SpotTrade" not in permissions:
            raise HTTPException(status_code=400, detail="Trading permission required")

        if "Withdraw" in permissions:
            raise HTTPException(status_code=400, detail="Withdrawal must be disabled")

        return True
