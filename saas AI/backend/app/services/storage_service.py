import uuid
import boto3
from botocore.client import Config

from app.core.storage_config import storage_settings


class StorageService:

    def __init__(self):

        self.client = boto3.client(
            "s3",
            endpoint_url=storage_settings.R2_ENDPOINT,
            aws_access_key_id=storage_settings.R2_ACCESS_KEY,
            aws_secret_access_key=storage_settings.R2_SECRET_KEY,
            config=Config(signature_version="s3v4"),
        )

    def generate_upload_url(self, file_type: str, user_id: str):

        file_id = str(uuid.uuid4())

        key = f"uploads/{user_id}/{file_type}/{file_id}"

        url = self.client.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": storage_settings.R2_BUCKET,
                "Key": key,
            },
            ExpiresIn=300,
        )

        public_url = f"{storage_settings.R2_PUBLIC_URL}/{key}"

        return {
            "upload_url": url,
            "file_url": public_url,
            "key": key,
        }


storage_service = StorageService()