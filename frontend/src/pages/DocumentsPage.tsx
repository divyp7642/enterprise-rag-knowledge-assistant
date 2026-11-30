import { useEffect, useState } from "react";
import axios from "axios";

import {
  Files,
  FileText,
  LoaderCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getDocuments } from "../api/documents";

import DocumentUpload from "../components/DocumentUpload";
import EmbeddingRetryButton from "../components/EmbeddingRetryButton";

import type {
  DocumentResponse,
} from "../types/document";

import "./DocumentsPage.css";
import "../components/DocumentUpload.css";
import "../components/EmbeddingRetryButton.css";


export default function DocumentsPage() {
  const [documents, setDocuments] = useState<
    DocumentResponse[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);


  function refreshDocuments() {
    setIsLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  }


  useEffect(() => {
    let active = true;

    async function loadDocuments() {
      try {
        const data = await getDocuments();

        if (active) {
          setDocuments(data);
        }

      } catch (err) {
        if (active) {
          if (axios.isAxiosError(err)) {
            const detail = err.response?.data?.detail;

            setError(
              typeof detail === "string"
                ? detail
                : "Unable to retrieve documents."
            );
          } else {
            setError("An unexpected error occurred.");
          }
        }

      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadDocuments();

    return () => {
      active = false;
    };
  }, [refreshKey]);


  return (
    <>
      <section className="dashboard-welcome">

        <h1>Document Management</h1>

        <p>
          Upload, manage, and index your organization's
          knowledge documents.
        </p>

      </section>


      {/* Upload document */}

      <DocumentUpload
        onUploadSuccess={refreshDocuments}
      />


      {/* Document listing */}

      <section className="dashboard-card">

        <div className="documents-card-header">

          <h2>Knowledge Documents</h2>

          <button
            type="button"
            className="embedding-retry-button"
            disabled={isLoading}
            onClick={refreshDocuments}
          >
            <RefreshCw
              size={16}
              className={isLoading ? "spinner" : ""}
            />
            Refresh
          </button>

        </div>


        {isLoading && (
          <div className="documents-loading" role="status">

            <LoaderCircle
              size={32}
              className="spinner"
            />

            <p>Loading your documents...</p>

          </div>
        )}


        {!isLoading && error && (
          <div className="documents-error" role="alert">

            <AlertCircle size={20} />

            <span>{error}</span>

          </div>
        )}


        {!isLoading &&
          !error &&
          documents.length === 0 && (

            <div className="documents-empty">

              <Files size={48} />

              <h3>No documents yet</h3>

              <p>
                Upload your first PDF to start building
                your knowledge base.
              </p>

            </div>
          )}


        {!isLoading &&
          !error &&
          documents.length > 0 && (

            <div className="documents-table-wrapper">

              <table className="documents-table">

                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Uploaded</th>
                    <th>Chunks</th>
                    <th>Embeddings</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {documents.map((document) => (

                    <tr key={document.document_id}>

                      <td>
                        <div className="document-name">

                          <FileText size={22} />

                          <span>{document.filename}</span>

                        </div>
                      </td>

                      <td>
                        {new Date(
                          document.uploaded_at
                        ).toLocaleDateString()}
                      </td>

                      <td>{document.chunks_created}</td>

                      <td>
                        {document.embeddings_created}
                        {" / "}
                        {document.chunks_created}
                      </td>

                      <td>

                        <span
                          className={
                            `document-status ${document.status}`
                          }
                        >

                          {document.status === "ready" ? (
                            <>
                              <CheckCircle2 size={15} />
                              Ready
                            </>
                          ) : (
                            <>
                              <Clock size={15} />
                              Pending
                            </>
                          )}

                        </span>

                      </td>

                      <td>

                        {document.status === "pending" ? (

                          <EmbeddingRetryButton
                            documentId={document.document_id}
                            onRetrySuccess={refreshDocuments}
                          />

                        ) : (

                          <span className="document-no-action">
                            —
                          </span>

                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>
          )}

      </section>
    </>
  );
}