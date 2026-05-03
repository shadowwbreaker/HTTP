from cryptography.fernet import Fernet
import base64
import os

# Ключ шифрования — хранить в ENV
SECRET_KEY = os.getenv("EXCHANGE_KEY_SECRET", None)
if not SECRET_KEY:
    # Генерация случайного ключа (только для dev)
    SECRET_KEY = base64.urlsafe_b64encode(os.urandom(32))
fernet = Fernet(SECRET_KEY)


def encrypt_data(data: str) -> str:
    return fernet.encrypt(data.encode()).decode()


def decrypt_data(token: str) -> str:
    return fernet.decrypt(token.encode()).decode()
