import api from "./client";

import type {
  DocumentResponse,
  DocumentUploadResponse,
  DocumentEmbeddingResponse,
} from "../types/document";


export async function getDocuments(): Promise<DocumentResponse[]> {
  const response = await api.get<DocumentResponse[]>(
    "/documents"
  );

  return response.data;
}


export async function uploadDocument(
  file: File
): Promise<DocumentUploadResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<DocumentUploadResponse>(
    "/documents/upload",
    formData
  );

  return response.data;
}


export async function retryDocumentEmbeddings(
  documentId: number
): Promise<DocumentEmbeddingResponse> {
  const response = await api.post<DocumentEmbeddingResponse>(
    `/documents/${documentId}/embed`
  );

  return response.data;
}