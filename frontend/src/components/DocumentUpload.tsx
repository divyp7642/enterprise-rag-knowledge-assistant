import { useRef, useState } from "react";
import axios from "axios";

import {
  UploadCloud,
  FileText,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

import { uploadDocument } from "../api/documents";


interface DocumentUploadProps {
  onUploadSuccess: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;


export default function DocumentUpload({
  onUploadSuccess,
}: DocumentUploadProps) {

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  function handleFileSelection(file: File | null) {
    setError("");
    setSuccess("");
    setSelectedFile(null);

    if (!file) {
      return;
    }

    if (
      !file.name.toLowerCase().endsWith(".pdf") ||
      file.type !== "application/pdf"
    ) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("PDF files must not exceed 10 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    setSelectedFile(file);
  }


  function clearFile() {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }


  async function handleUpload() {
    if (!selectedFile || isUploading) {
      return;
    }

    setIsUploading(true);
    setError("");
    setSuccess("");

    try {
      const response = await uploadDocument(selectedFile);

      if (response.status === "ready") {
        setSuccess(
          `${response.filename} uploaded and indexed successfully.`
        );
      } else {
        setSuccess(
          `${response.filename} was uploaded, but indexing is incomplete.`
        );
      }

      clearFile();
      onUploadSuccess();

    } catch (err) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Upload could not be confirmed. Check your document list before retrying."
        );
      } else {
        setError("An unexpected error occurred.");
      }

    } finally {
      setIsUploading(false);
    }
  }


  return (
    <section className="dashboard-card">

      <h2>Upload Document</h2>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        hidden
        disabled={isUploading}
        onChange={(event) => {
          handleFileSelection(
            event.target.files?.[0] ?? null
          );

          event.target.value = "";
        }}
      />


      <button
        type="button"
        className="document-upload-zone"
        disabled={isUploading}
        onClick={() => fileInputRef.current?.click()}
      >

        <UploadCloud size={42} />

        <h3>Choose a PDF document</h3>

        <p>Click here to browse your files</p>

        <span>PDF only · Maximum 10 MB</span>

      </button>


      {selectedFile && (
        <div className="document-selected-file">

          <FileText size={24} />

          <div className="document-selected-details">

            <strong>{selectedFile.name}</strong>

            <span>
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </span>

          </div>

          <button
            type="button"
            className="document-remove-file"
            disabled={isUploading}
            onClick={clearFile}
            aria-label="Remove selected file"
          >
            <X size={20} />
          </button>

        </div>
      )}


      {error && (
        <div className="documents-error" role="alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}


      {success && (
        <div className="documents-success" role="status">
          <CheckCircle2 size={20} />
          <span>{success}</span>
        </div>
      )}


      <button
        type="button"
        className="document-upload-button"
        disabled={!selectedFile || isUploading}
        onClick={handleUpload}
      >

        {isUploading ? (
          <>
            <LoaderCircle size={20} className="spinner" />
            Uploading and indexing...
          </>
        ) : (
          <>
            <UploadCloud size={20} />
            Upload Document
          </>
        )}

      </button>

    </section>
  );
}