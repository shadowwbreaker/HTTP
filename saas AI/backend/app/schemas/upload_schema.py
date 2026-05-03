from pydantic import BaseModel, Field
from typing import Literal


class UploadRequest(BaseModel):

    file_type: Literal["face", "video"]

    content_type: str = Field(
        ...,
        description="mime type",
    )


class UploadResponse(BaseModel):

    upload_url: str
    file_url: str
    key: str