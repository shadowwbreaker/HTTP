# backend/schemas/exchange.py

from pydantic import BaseModel


class AddExchangeKeyRequest(BaseModel):

    exchange: str

    api_key: str

    api_secret: str