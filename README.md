# Enterprise RAG Knowledge Assistant

A full-stack, multi-tenant, AI-powered document retrieval and question-answering platform built with FastAPI, React, PostgreSQL, pgvector, OpenAI, Redis, and Docker.

The application enables organizations to upload PDF documents, build isolated knowledge bases, and retrieve intelligent, context-aware answers with source references.

## Features

- JWT-based user registration and authentication
- Argon2id password hashing
- Organization-level data isolation
- Interactive React dashboard
- PDF document upload and text extraction
- Document chunking and OpenAI embeddings
- Document indexing status and embedding recovery
- Vector similarity search using PostgreSQL and pgvector
- AI-powered question answering with source references
- Redis caching with organization-scoped cache keys
- SQLAlchemy ORM and Alembic database migrations
- Automated backend testing with pytest
- Interactive Swagger API documentation
- Docker Compose orchestration
- Nginx reverse proxy
- Persistent PostgreSQL storage
- Container health checks

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python 3.14, FastAPI |
| Database | PostgreSQL 17 |
| ORM | SQLAlchemy |
| Vector Search | pgvector |
| Embedding Model | text-embedding-3-small |
| Answer Generation | GPT-4o-mini |
| Authentication | JWT, Argon2id |
| Caching | Redis 7 |
| Migrations | Alembic |
| Testing | pytest |
| Containerization | Docker, Docker Compose |
| Web Server | Nginx |

## System Architecture

```text
User Browser
      |
      v
React + TypeScript Frontend
      |
      v
Nginx Reverse Proxy
      |
      v
FastAPI REST API
      |
      +-- JWT Authentication
      |
      +-- Organization Authorization
      |
      +-- Document Management
      |     |
      |     +-- PDF Extraction
      |     +-- Text Chunking
      |     +-- OpenAI Embeddings
      |     +-- PostgreSQL + pgvector
      |
      +-- RAG Question Answering
            |
            +-- Organization-Scoped Redis Cache
            +-- Vector Similarity Search
            +-- Relevant Document Context
            +-- OpenAI Answer Generation
            +-- Retrieved Source References
```

## Quick Start with Docker

Docker Compose is the recommended method for running the complete application locally.

### Prerequisites

- Git
- Docker Desktop or Docker Engine with Docker Compose
- OpenAI API key

### 1. Clone the Repository

```bash
git clone https://github.com/divyp7642/enterprise-rag-knowledge-assistant.git
cd enterprise-rag-knowledge-assistant
```

### 2. Configure Environment Variables

Create a `.env.docker` file in the project root:

```dotenv
DB_USER=rag_user
DB_PASSWORD=replace_with_a_secure_password
DB_HOST=postgres
DB_PORT=5432
DB_NAME=enterprise_rag

REDIS_HOST=redis
REDIS_PORT=6379
REDIS_DB=0

JWT_SECRET_KEY=replace_with_a_long_random_secret
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

OPENAI_API_KEY=your_openai_api_key
```

Replace all credential placeholders before starting the application.

Never commit environment files, database passwords, JWT secrets, or OpenAI API keys.

### 3. Build and Start the Application

```powershell
docker compose --env-file .env.docker up -d --build
```

Docker Compose starts four services:

| Service | Responsibility |
|---|---|
| frontend | React application served through Nginx |
| backend | FastAPI REST API and RAG processing |
| postgres | PostgreSQL database with pgvector |
| redis | AI response caching |

Database migrations are applied automatically during backend startup.

### 4. Verify Container Status

```powershell
docker compose --env-file .env.docker ps
```

Verify Redis connectivity:

```powershell
docker compose --env-file .env.docker exec redis redis-cli ping
```

Expected response:

```text
PONG
```

Verify database migration status:

```powershell
docker compose --env-file .env.docker exec backend alembic current
```

### 5. Access the Application

Open the following URL in your browser:

http://localhost:8080

Register a new organization, sign in, upload a PDF document, and start asking questions using the AI Assistant.

### 6. View Container Logs

```powershell
docker compose --env-file .env.docker logs -f
```

View backend logs only:

```powershell
docker compose --env-file .env.docker logs -f backend
```

### 7. Stop the Application

```powershell
docker compose --env-file .env.docker down
```

PostgreSQL data is preserved using a named Docker volume.

Restart the application:

```powershell
docker compose --env-file .env.docker up -d
```

Do not use `docker compose down -v` unless you intentionally want to delete the application's Docker-managed database data.

## Manual Development Setup

### Prerequisites

- Python 3.14 or a compatible version
- Node.js and npm
- PostgreSQL with pgvector installed
- Redis server
- OpenAI API key

### Backend Installation

Create a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

### Backend Environment Configuration

Create a `.env` file in the project root:

```dotenv
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0

JWT_SECRET_KEY=replace_with_a_long_random_secret
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

OPENAI_API_KEY=your_openai_api_key
```

### Database Setup

Create a PostgreSQL database and enable pgvector in that database:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Run database migrations:

```powershell
alembic upgrade head
```

### Start the Backend

```powershell
python -m uvicorn app.main:app --reload
```

API documentation:

http://127.0.0.1:8000/docs

Health endpoint:

http://127.0.0.1:8000/health

### Frontend Installation

Open a separate terminal:

```powershell
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Access the development frontend:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API status |
| GET | `/health` | Health response |
| POST | `/auth/register` | Register a user and organization |
| POST | `/auth/login` | Authenticate and obtain JWT |
| GET | `/auth/me` | Get authenticated user |
| GET | `/documents` | List organization documents |
| POST | `/documents/upload` | Upload and index a PDF |
| POST | `/documents/{document_id}/embed` | Retry document indexing |
| POST | `/rag/ask` | Ask a document-grounded question |

Protected endpoints require a valid JWT bearer token.

## RAG Workflow

1. An authenticated user uploads a PDF document.
2. The backend validates the file and extracts its text.
3. The extracted text is divided into overlapping chunks.
4. OpenAI generates 1,536-dimensional vector embeddings.
5. PostgreSQL stores document chunks and embeddings.
6. The user submits a question through the AI Assistant.
7. The question is converted into a vector embedding.
8. pgvector retrieves relevant chunks using cosine similarity within the authenticated user's organization.
9. OpenAI generates an answer using the retrieved document context.
10. The application displays the answer and retrieved source references.
11. Redis caches eligible answers using organization-scoped cache keys.

## Multi-Tenant Isolation

Users and documents belong to organizations.

The backend derives the organization ID from the authenticated user rather than trusting an organization ID supplied by the client.

Document listing, embedding recovery, and semantic retrieval are restricted to the authenticated user's organization.

Redis cache keys include the organization ID to prevent cross-organization cache reuse.

## Document Management

The document management interface supports:

- PDF uploads up to 10 MB
- File validation
- Document listing
- Chunk and embedding counts
- Ready and pending indexing statuses
- Retry indexing for incomplete embeddings

## Security

The application implements:

- JWT-based authentication
- Argon2id password hashing
- Protected API endpoints
- Organization-scoped document access
- Organization-scoped caching
- Environment-based credential management
- Non-root backend container execution
- Internal Docker networking
- Localhost-only frontend port exposure

These controls provide a foundation for secure application development. A comprehensive production security review is still required before public deployment.

## Testing

Run the automated backend test suite:

```powershell
python -m pytest -q
```

The backend test suite covers authentication, security, document processing, embeddings, semantic search, caching, answer generation, and organization isolation.

Run frontend linting and build validation:

```powershell
cd frontend
npm run lint
npm run build
```

Docker integration testing includes:

- Container startup and health checks
- Automatic database migrations
- User registration and login
- PDF upload and embedding generation
- AI question answering with retrieved sources
- PostgreSQL data persistence
- Redis connectivity

## Project Structure

```text
enterprise-rag-knowledge-assistant/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── rag/
│   ├── schemas/
│   ├── services/
│   └── main.py
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker/
│   └── postgres/
│       └── init.sql
├── migrations/
│   └── versions/
├── tests/
├── Dockerfile
├── docker-compose.yml
├── alembic.ini
├── requirements.txt
└── README.md
```

## Current Scope

The project provides a functional, containerized, full-stack RAG application suitable for local development and demonstration.

Potential future enhancements include:

- Cloud deployment
- Kubernetes orchestration
- CI/CD pipelines
- Centralized monitoring and observability
- Asynchronous document processing
- Comprehensive production security hardening

## Author

**Divykumar Patel**

GitHub: https://github.com/divyp7642

Repository: https://github.com/divyp7642/enterprise-rag-knowledge-assistant