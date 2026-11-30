import logging
from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from pypdf import PdfReader
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.document import (
    DocumentResponse,
    DocumentUploadResponse,
    DocumentEmbeddingResponse,
)
from app.services.cache_service import CacheService
from app.services.document_service import (
    save_document,
    list_documents,
)
from app.services.embedding_service import (
    embed_document_chunks,
)
from app.services.document_embedding_service import (
    DocumentNotFoundError,
    retry_document_embeddings,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)

MAX_FILE_SIZE = 10 * 1024 * 1024


@router.get("", response_model=list[DocumentResponse])
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return list_documents(
            db=db,
            organization_id=current_user.organization_id,
        )

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Database error while retrieving documents",
        )


@router.post(
    "/upload",
    status_code=201,
    response_model=DocumentUploadResponse,
)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        if (
            not file.filename
            or not file.filename.lower().endswith(".pdf")
        ):
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are allowed",
            )

        if file.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF content type",
            )

        content = file.file.read(MAX_FILE_SIZE + 1)

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="PDF exceeds the 10 MB limit",
            )

        if not content.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file",
            )

        try:
            reader = PdfReader(BytesIO(content))

            if reader.is_encrypted:
                raise HTTPException(
                    status_code=400,
                    detail="Encrypted PDFs are not supported",
                )

            extracted_text = "\n".join(
                page.extract_text() or ""
                for page in reader.pages
            )

        except HTTPException:
            raise

        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Unable to process PDF",
            )

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in PDF",
            )

        organization_id = current_user.organization_id

        document, chunk_count = save_document(
            db=db,
            filename=file.filename,
            content_type=file.content_type,
            extracted_text=extracted_text,
            organization_id=organization_id,
            uploaded_by_user_id=current_user.id,
        )

        document_id = document.id
        filename = document.filename

        embeddings_created = 0

        try:
            embeddings_created = embed_document_chunks(
                db=db,
                document_id=document_id,
                organization_id=organization_id,
            )

        except Exception as error:
            db.rollback()

            logger.warning(
                "Embedding generation failed for document %s: %s",
                document_id,
                type(error).__name__,
            )

        status = (
            "ready"
            if chunk_count > 0
            and embeddings_created == chunk_count
            else "pending"
        )

        cache_service = CacheService()

        cache_invalidated = (
            cache_service.invalidate_rag_cache(
                organization_id=organization_id
            )
        )

        return {
            "document_id": document_id,
            "filename": filename,
            "pages": len(reader.pages),
            "characters_extracted": len(extracted_text),
            "chunks_created": chunk_count,
            "embeddings_created": embeddings_created,
            "status": status,
            "cache_invalidated": cache_invalidated,
            "message": (
                "Document saved successfully"
                if status == "ready"
                else "Document saved. Embedding generation incomplete."
            ),
        }

    except HTTPException:
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error while saving document",
        )

    finally:
        file.file.close()


@router.post(
    "/{document_id}/embed",
    response_model=DocumentEmbeddingResponse,
)
def retry_embeddings(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if document_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID",
        )

    try:
        return retry_document_embeddings(
            db=db,
            document_id=document_id,
            organization_id=current_user.organization_id,
        )

    except DocumentNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error while generating embeddings",
        )

    except Exception as error:
        db.rollback()

        logger.warning(
            "Embedding retry failed for document %s: %s",
            document_id,
            type(error).__name__,
        )

        raise HTTPException(
            status_code=503,
            detail="Embedding generation failed. Please try again later.",
        )