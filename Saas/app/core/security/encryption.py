# backend/core/security/encryption.py

import base64
import os
from cryptography.fernet import Fernet, InvalidToken
from core.logging import get_logger

logger = get_logger(__name__)


class EncryptionService:
    """
    Production-grade encryption service for API keys.

    Uses AES-256 via Fernet.
    """

    def __init__(self, secret: str):
        if not secret:
            raise ValueError("ENCRYPTION_SECRET must be set")

        key = base64.urlsafe_b64encode(secret.encode().ljust(32)[:32])
        self.fernet = Fernet(key)

    def encrypt(self, value: str) -> str:
        """
        Encrypt sensitive value.
        """
        if not value:
            raise ValueError("Cannot encrypt empty value")

        encrypted = self.fernet.encrypt(value.encode())

        return encrypted.decode()

    def decrypt(self, encrypted_value: str) -> str:
        """
        Decrypt sensitive value.
        """
        try:
            decrypted = self.fernet.decrypt(encrypted_value.encode())

            return decrypted.decode()

        except InvalidToken:
            logger.error("Invalid encryption token")
            raise ValueError("Failed to decrypt value")