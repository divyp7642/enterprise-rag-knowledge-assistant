from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class DocumentUploadResponse(BaseModel):
    document_id: int
    filename: str
    pages: int
    characters_extracted: int
    chunks_created: int
    embeddings_created: int
    status: Literal["ready", "pending"]
    cache_invalidated: bool
    message: str


class DocumentResponse(BaseModel):
    document_id: int
    filename: str
    content_type: str
    uploaded_at: datetime
    chunks_created: int
    embeddings_created: int
    status: Literal["ready", "pending"]


class DocumentEmbeddingResponse(BaseModel):
    document_id: int
    embeddings_created: int
    status: Literal["ready", "pending"]
    message: str