# backend/core/exchange/key_manager.py

from core.security import encryption_service
from core.logging import get_logger

logger = get_logger(__name__)


class ExchangeKeyManager:

    @staticmethod
    def encrypt_keys(api_key: str, api_secret: str):

        encrypted_key = encryption_service.encrypt(api_key)
        encrypted_secret = encryption_service.encrypt(api_secret)

        return encrypted_key, encrypted_secret

    @staticmethod
    def decrypt_keys(encrypted_key: str, encrypted_secret: str):

        api_key = encryption_service.decrypt(encrypted_key)
        api_secret = encryption_service.decrypt(encrypted_secret)

        return api_key, api_secret