from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.document import Document, DocumentChunk
from app.schemas.document import DocumentResponse


def split_text(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200,
) -> list[str]:
    if chunk_size <= 0 or not 0 <= overlap < chunk_size:
        raise ValueError("Invalid chunk configuration")

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end == len(text):
            break

        start = end - overlap

    return chunks


def save_document(
    db: Session,
    filename: str,
    content_type: str,
    extracted_text: str,
    organization_id: int,
    uploaded_by_user_id: int,
) -> tuple[Document, int]:
    """
    Save a document and its chunks under
    the authenticated user's organization.
    """

    if organization_id <= 0 or uploaded_by_user_id <= 0:
        raise ValueError("Invalid document ownership")

    chunks = split_text(extracted_text)

    if not chunks:
        raise ValueError("Document contains no text")

    try:
        document = Document(
            filename=filename,
            content_type=content_type,
            organization_id=organization_id,
            uploaded_by=uploaded_by_user_id,
        )

        db.add(document)
        db.flush()

        for index, content in enumerate(chunks):
            db.add(
                DocumentChunk(
                    document_id=document.id,
                    chunk_index=index,
                    content=content,
                    embedding=None,
                )
            )

        db.commit()
        db.refresh(document)

        return document, len(chunks)

    except Exception:
        db.rollback()
        raise


def list_documents(
    db: Session,
    organization_id: int,
) -> list[DocumentResponse]:
    """
    Retrieve documents belonging only to
    the authenticated user's organization.
    """

    if organization_id <= 0:
        raise ValueError("Invalid organization ID")

    statement = (
        select(
            Document.id,
            Document.filename,
            Document.content_type,
            Document.uploaded_at,
            func.count(DocumentChunk.id).label(
                "chunks_created"
            ),
            func.count(DocumentChunk.embedding).label(
                "embeddings_created"
            ),
        )
        .outerjoin(
            DocumentChunk,
            DocumentChunk.document_id == Document.id,
        )
        .where(
            Document.organization_id == organization_id
        )
        .group_by(
            Document.id,
            Document.filename,
            Document.content_type,
            Document.uploaded_at,
        )
        .order_by(
            Document.uploaded_at.desc(),
            Document.id.desc(),
        )
    )

    rows = db.execute(statement).all()

    return [
        DocumentResponse(
            document_id=row.id,
            filename=row.filename,
            content_type=row.content_type,
            uploaded_at=row.uploaded_at,
            chunks_created=row.chunks_created,
            embeddings_created=row.embeddings_created,
            status=(
                "ready"
                if row.chunks_created > 0
                and row.chunks_created == row.embeddings_created
                else "pending"
            ),
        )
        for row in rows
    ]