export interface RAGRequest {
  question: string;
  top_k?: number;
}

export interface RAGSource {
  chunk_id: number;
  document_id: number;
  similarity: number;
}

export interface RAGResponse {
  question: string;
  answer: string | null;
  sources: RAGSource[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sources?: RAGSource[];
}