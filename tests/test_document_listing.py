from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.main import app
from app.services.document_service import list_documents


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


def create_document_row(
    document_id=3,
    chunks_created=15,
    embeddings_created=15,
):
    return SimpleNamespace(
        id=document_id,
        filename="test.pdf",
        content_type="application/pdf",
        uploaded_at=datetime.now(timezone.utc),
        chunks_created=chunks_created,
        embeddings_created=embeddings_created,
    )


def test_listing_requires_authentication():
    app.dependency_overrides.clear()

    with TestClient(app) as client:
        response = client.get("/documents")

    assert response.status_code == 401


def test_authenticated_document_listing(authenticated_client):
    client, fake_db = authenticated_client

    fake_db.execute.return_value.all.return_value = [
        create_document_row()
    ]

    response = client.get("/documents")

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["document_id"] == 3
    assert data[0]["filename"] == "test.pdf"
    assert data[0]["chunks_created"] == 15
    assert data[0]["embeddings_created"] == 15
    assert data[0]["status"] == "ready"


def test_empty_document_listing(authenticated_client):
    client, fake_db = authenticated_client

    fake_db.execute.return_value.all.return_value = []

    response = client.get("/documents")

    assert response.status_code == 200
    assert response.json() == []


def test_listing_uses_authenticated_organization(
    authenticated_client,
):
    client, fake_db = authenticated_client

    with patch(
        "app.api.documents.list_documents",
        return_value=[],
    ) as mock_list:

        response = client.get("/documents")

        assert response.status_code == 200

        mock_list.assert_called_once_with(
            db=fake_db,
            organization_id=TEST_ORGANIZATION_ID,
        )


def test_listing_database_failure(authenticated_client):
    client, fake_db = authenticated_client

    fake_db.execute.side_effect = SQLAlchemyError(
        "Database unavailable"
    )

    response = client.get("/documents")

    assert response.status_code == 500

    assert response.json()["detail"] == (
        "Database error while retrieving documents"
    )


def test_service_ready_document():
    fake_db = MagicMock()

    fake_db.execute.return_value.all.return_value = [
        create_document_row(
            chunks_created=15,
            embeddings_created=15,
        )
    ]

    result = list_documents(
        db=fake_db,
        organization_id=TEST_ORGANIZATION_ID,
    )

    assert len(result) == 1
    assert result[0].status == "ready"


def test_service_pending_document():
    fake_db = MagicMock()

    fake_db.execute.return_value.all.return_value = [
        create_document_row(
            chunks_created=15,
            embeddings_created=10,
        )
    ]

    result = list_documents(
        db=fake_db,
        organization_id=TEST_ORGANIZATION_ID,
    )

    assert result[0].status == "pending"


def test_service_document_without_chunks():
    fake_db = MagicMock()

    fake_db.execute.return_value.all.return_value = [
        create_document_row(
            chunks_created=0,
            embeddings_created=0,
        )
    ]

    result = list_documents(
        db=fake_db,
        organization_id=TEST_ORGANIZATION_ID,
    )

    assert result[0].status == "pending"


def test_service_invalid_organization_id():
    fake_db = MagicMock()

    with pytest.raises(
        ValueError,
        match="Invalid organization ID",
    ):
        list_documents(
            db=fake_db,
            organization_id=0,
        )

    fake_db.execute.assert_not_called()


def test_service_filters_by_organization():
    fake_db = MagicMock()

    fake_db.execute.return_value.all.return_value = []

    list_documents(
        db=fake_db,
        organization_id=TEST_ORGANIZATION_ID,
    )

    statement = fake_db.execute.call_args.args[0]
    compiled = statement.compile()

    assert "WHERE documents.organization_id =" in str(
        compiled
    )

    assert TEST_ORGANIZATION_ID in compiled.params.values()