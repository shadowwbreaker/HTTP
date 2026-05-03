import hashlib
import secrets


class TokenService:

    @staticmethod
    def generate_token():
        return secrets.token_urlsafe(48)

    @staticmethod
    def hash_token(token: str):
        return hashlib.sha256(token.encode()).hexdigest()
