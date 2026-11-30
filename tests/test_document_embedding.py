from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.main import app
from app.schemas.document import DocumentEmbeddingResponse
from app.services.document_embedding_service import (
    DocumentNotFoundError,
    retry_document_embeddings,
)


TEST_DOCUMENT_ID = 3
TEST_ORGANIZATION_ID = 3
TEST_USER_ID = 3


@pytest.fixture
def authenticated_client():
    fake_db = MagicMock()

    app.dependency_overrides[get_db] = lambda: fake_db

    app.dependency_overrides[get_current_user] = (
        lambda: SimpleNamespace(
            id=TEST_USER_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )
    )

    try:
        with TestClient(app) as client:
            yield client, fake_db

    finally:
        app.dependency_overrides.clear()


def test_retry_requires_authentication():
    app.dependency_overrides.clear()

    with TestClient(app) as client:
        response = client.post("/documents/3/embed")

    assert response.status_code == 401


def test_retry_embeddings_success(authenticated_client):
    client, fake_db = authenticated_client

    with patch(
        "app.api.documents.retry_document_embeddings",
        return_value=DocumentEmbeddingResponse(
            document_id=TEST_DOCUMENT_ID,
            embeddings_created=15,
            status="ready",
            message="Document embeddings are ready",
        ),
    ) as mock_retry:

        response = client.post("/documents/3/embed")

        assert response.status_code == 200

        data = response.json()

        assert data["document_id"] == 3
        assert data["embeddings_created"] == 15
        assert data["status"] == "ready"

        mock_retry.assert_called_once_with(
            db=fake_db,
            document_id=TEST_DOCUMENT_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )


def test_retry_invalid_document_id(authenticated_client):
    client, _ = authenticated_client

    with patch(
        "app.api.documents.retry_document_embeddings"
    ) as mock_retry:

        response = client.post("/documents/0/embed")

        assert response.status_code == 400

        assert response.json()["detail"] == (
            "Invalid document ID"
        )

        mock_retry.assert_not_called()


def test_retry_document_not_found(authenticated_client):
    client, _ = authenticated_client

    with patch(
        "app.api.documents.retry_document_embeddings",
        side_effect=DocumentNotFoundError(
            "Document not found"
        ),
    ):
        response = client.post("/documents/2/embed")

        assert response.status_code == 404

        assert response.json()["detail"] == (
            "Document not found"
        )


def test_retry_openai_failure(authenticated_client):
    client, fake_db = authenticated_client

    with patch(
        "app.api.documents.retry_document_embeddings",
        side_effect=RuntimeError(
            "OpenAI service unavailable"
        ),
    ):
        response = client.post("/documents/3/embed")

        assert response.status_code == 503

        assert response.json()["detail"] == (
            "Embedding generation failed. Please try again later."
        )

        fake_db.rollback.assert_called_once()


def test_retry_database_failure(authenticated_client):
    client, fake_db = authenticated_client

    with patch(
        "app.api.documents.retry_document_embeddings",
        side_effect=SQLAlchemyError(
            "Database unavailable"
        ),
    ):
        response = client.post("/documents/3/embed")

        assert response.status_code == 500

        fake_db.rollback.assert_called_once()


def test_service_rejects_document_outside_organization():
    fake_db = MagicMock()
    fake_db.scalar.return_value = None

    with patch(
        "app.services.document_embedding_service.embed_document_chunks"
    ) as mock_embed:

        with pytest.raises(
            DocumentNotFoundError,
            match="Document not found",
        ):
            retry_document_embeddings(
                db=fake_db,
                document_id=2,
                organization_id=3,
            )

        mock_embed.assert_not_called()
        fake_db.execute.assert_not_called()


def test_service_recovers_pending_embeddings():
    fake_db = MagicMock()

    fake_db.scalar.return_value = SimpleNamespace(
        id=TEST_DOCUMENT_ID,
        organization_id=TEST_ORGANIZATION_ID,
    )

    fake_db.execute.return_value.one.return_value = (
        15,
        15,
    )

    with patch(
        "app.services.document_embedding_service.embed_document_chunks",
        return_value=5,
    ) as mock_embed:

        result = retry_document_embeddings(
            db=fake_db,
            document_id=TEST_DOCUMENT_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )

        assert result.document_id == 3
        assert result.embeddings_created == 15
        assert result.status == "ready"

        mock_embed.assert_called_once_with(
            db=fake_db,
            document_id=TEST_DOCUMENT_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )


def test_service_incomplete_embeddings():
    fake_db = MagicMock()

    fake_db.scalar.return_value = SimpleNamespace(
        id=TEST_DOCUMENT_ID,
        organization_id=TEST_ORGANIZATION_ID,
    )

    fake_db.execute.return_value.one.return_value = (
        15,
        10,
    )

    with patch(
        "app.services.document_embedding_service.embed_document_chunks",
        return_value=5,
    ):
        result = retry_document_embeddings(
            db=fake_db,
            document_id=TEST_DOCUMENT_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )

        assert result.embeddings_created == 10
        assert result.status == "pending"


def test_service_already_completed_document():
    fake_db = MagicMock()

    fake_db.scalar.return_value = SimpleNamespace(
        id=TEST_DOCUMENT_ID,
        organization_id=TEST_ORGANIZATION_ID,
    )

    fake_db.execute.return_value.one.return_value = (
        15,
        15,
    )

    with patch(
        "app.services.document_embedding_service.embed_document_chunks",
        return_value=0,
    ):
        result = retry_document_embeddings(
            db=fake_db,
            document_id=TEST_DOCUMENT_ID,
            organization_id=TEST_ORGANIZATION_ID,
        )

        assert result.embeddings_created == 15
        assert result.status == "ready"