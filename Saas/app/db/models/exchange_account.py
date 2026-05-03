from sqlalchemy import Column, String, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from uuid import uuid4
from app.utils.encryption import encrypt_data, decrypt_data

Base = declarative_base()

class ExchangeAccount(Base):
    __tablename__ = "exchange_accounts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    exchange_name = Column(String, nullable=False)
    api_key_encrypted = Column(String, nullable=False)
    api_secret_encrypted = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

    def set_keys(self, api_key: str, api_secret: str):
        self.api_key_encrypted = encrypt_data(api_key)
        self.api_secret_encrypted = encrypt_data(api_secret)

    def get_keys(self):
        return decrypt_data(self.api_key_encrypted), decrypt_data(self.api_secret_encrypted)
