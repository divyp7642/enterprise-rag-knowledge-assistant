export type DocumentStatus = "ready" | "pending";

export interface DocumentResponse {
  document_id: number;
  filename: string;
  content_type: string;
  uploaded_at: string;
  chunks_created: number;
  embeddings_created: number;
  status: DocumentStatus;
}

export interface DocumentUploadResponse {
  document_id: number;
  filename: string;
  pages: number;
  characters_extracted: number;
  chunks_created: number;
  embeddings_created: number;
  status: DocumentStatus;
  cache_invalidated: boolean;
  message: string;
}

export interface DocumentEmbeddingResponse {
  document_id: number;
  embeddings_created: number;
  status: DocumentStatus;
  message: string;
}