# backend/core/security/__init__.py

import os
from core.security.encryption import EncryptionService

ENCRYPTION_SECRET = os.getenv("ENCRYPTION_SECRET")

encryption_service = EncryptionService(ENCRYPTION_SECRET)