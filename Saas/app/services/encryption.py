import os
from cryptography.fernet import Fernet
from fastapi import HTTPException


FERNET_SECRET = os.getenv("FERNET_SECRET")

if not FERNET_SECRET:
    raise RuntimeError("FERNET_SECRET is not set in environment variables")

fernet = Fernet(FERNET_SECRET)


def encrypt_value(value: str) -> str:
    try:
        return fernet.encrypt(value.encode()).decode()
    except Exception:
        raise HTTPException(status_code=500, detail="Encryption failed")


def decrypt_value(value: str) -> str:
    try:
        return fernet.decrypt(value.encode()).decode()
    except Exception:
        raise HTTPException(status_code=500, detail="Decryption failed")
