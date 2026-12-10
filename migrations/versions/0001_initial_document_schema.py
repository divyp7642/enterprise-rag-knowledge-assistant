"""Create initial document schema.

Revision ID: 0001_initial
Revises:
"""

from alembic import op
import sqlalchemy as sa
from pgvector.sqlalchemy import Vector


revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "documents",
        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True,
        ),
        sa.Column(
            "filename",
            sa.String(255),
            nullable=False,
        ),
        sa.Column(
            "content_type",
            sa.String(100),
            nullable=False,
        ),
        sa.Column(
            "uploaded_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
    )

    op.create_index(
        "ix_documents_id",
        "documents",
        ["id"],
    )

    op.create_table(
        "document_chunks",
        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True,
        ),
        sa.Column(
            "document_id",
            sa.Integer(),
            sa.ForeignKey("documents.id"),
            nullable=False,
        ),
        sa.Column(
            "chunk_index",
            sa.Integer(),
            nullable=False,
        ),
        sa.Column(
            "content",
            sa.Text(),
            nullable=False,
        ),
        sa.Column(
            "embedding",
            Vector(1536),
            nullable=True,
        ),
    )

    op.create_index(
        "ix_document_chunks_id",
        "document_chunks",
        ["id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_document_chunks_id",
        "document_chunks",
    )

    op.drop_table("document_chunks")

    op.drop_index(
        "ix_documents_id",
        "documents",
    )

    op.drop_table("documents")