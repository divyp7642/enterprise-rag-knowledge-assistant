from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.document import Document, DocumentChunk
from app.schemas.document import DocumentEmbeddingResponse
from app.services.embedding_service import embed_document_chunks


class DocumentNotFoundError(Exception):
    pass


def retry_document_embeddings(
    db: Session,
    document_id: int,
    organization_id: int,
) -> DocumentEmbeddingResponse:

    document = db.scalar(
        select(Document).where(
            Document.id == document_id,
            Document.organization_id == organization_id,
        )
    )

    if document is None:
        raise DocumentNotFoundError(
            "Document not found"
        )

    embed_document_chunks(
        db=db,
        document_id=document_id,
        organization_id=organization_id,
    )

    row = db.execute(
        select(
            func.count(DocumentChunk.id),
            func.count(DocumentChunk.embedding),
        ).where(
            DocumentChunk.document_id == document_id
        )
    ).one()

    total_chunks = row[0]
    total_embeddings = row[1]

    status = (
        "ready"
        if total_chunks > 0
        and total_chunks == total_embeddings
        else "pending"
    )

    return DocumentEmbeddingResponse(
        document_id=document_id,
        embeddings_created=total_embeddings,
        status=status,
        message=(
            "Document embeddings are ready"
            if status == "ready"
            else "Document embeddings are incomplete"
        ),
    )