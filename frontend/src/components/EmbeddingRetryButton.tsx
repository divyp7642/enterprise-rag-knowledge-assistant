import { useState } from "react";
import axios from "axios";

import {
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import {
  retryDocumentEmbeddings,
} from "../api/documents";


interface EmbeddingRetryButtonProps {
  documentId: number;
  onRetrySuccess: () => void;
}


export default function EmbeddingRetryButton({
  documentId,
  onRetrySuccess,
}: EmbeddingRetryButtonProps) {

  const [isRetrying, setIsRetrying] = useState(false);
  const [error, setError] = useState("");


  async function handleRetry() {
    if (isRetrying) {
      return;
    }

    setIsRetrying(true);
    setError("");

    try {
      await retryDocumentEmbeddings(documentId);

      onRetrySuccess();

    } catch (err) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Unable to retry indexing. Please try again."
        );
      } else {
        setError("An unexpected error occurred.");
      }

    } finally {
      setIsRetrying(false);
    }
  }


  return (
    <div className="embedding-retry-container">

      <button
        type="button"
        className="embedding-retry-button"
        disabled={isRetrying}
        onClick={handleRetry}
      >

        {isRetrying ? (
          <>
            <LoaderCircle
              size={16}
              className="spinner"
            />
            Indexing...
          </>
        ) : (
          <>
            <RefreshCw size={16} />
            Retry Indexing
          </>
        )}

      </button>

      {error && (
        <p
          className="embedding-retry-error"
          role="alert"
        >
          {error}
        </p>
      )}

    </div>
  );
}