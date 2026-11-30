import api from "./client";

import type {
  RAGRequest,
  RAGResponse,
} from "../types/rag";


export async function askQuestion(
  request: RAGRequest
): Promise<RAGResponse> {
  const response = await api.post<RAGResponse>(
    "/rag/ask",
    request
  );

  return response.data;
}