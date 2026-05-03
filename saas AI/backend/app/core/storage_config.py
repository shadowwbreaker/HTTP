from pydantic_settings import BaseSettings


class StorageSettings(BaseSettings):

    R2_ACCESS_KEY: str
    R2_SECRET_KEY: str
    R2_BUCKET: str
    R2_ENDPOINT: str
    R2_PUBLIC_URL: str

    class Config:
        env_file = ".env"


storage_settings = StorageSettings()