
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Upload,
  Trash2,
  Search,
  RefreshCw,
  Loader2,
  File,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import styles from "./documents.module.css";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type DocumentItem = {
  document_id: string;
  filename: string;
  status?: string;
  created_at?: string;
};

type SearchResult = {
  id?: string;
  content?: string;
  text?: string;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
};

function getDocumentList(data: unknown): DocumentItem[] {
  const obj = data as Record<string, unknown>;

  const possibleLists = [
    Array.isArray(data) ? data : null,
    Array.isArray(obj?.documents) ? obj.documents : null,
    Array.isArray(obj?.items) ? obj.items : null,
    Array.isArray(obj?.results) ? obj.results : null,
  ];

  const list = possibleLists.find((item) => item !== null) ?? [];

  return list.map((item: Record<string, unknown>) => ({
    document_id: String(
      item.document_id ?? item.id ?? item._id ?? ""
    ),
    filename: String(
      item.filename ?? item.file_name ?? item.name ?? "Untitled document"
    ),
    status: item.status ? String(item.status) : undefined,
    created_at: item.created_at
      ? String(item.created_at)
      : undefined,
  })).filter((item) => item.document_id);
}

async function getErrorMessage(response: Response) {
  try {
    const data = await response.json();
    return data.detail || data.message || "Something went wrong.";
  } catch {
    return `Request failed (${response.status}).`;
  }
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem("access_token");
  };

  const loadDocuments = useCallback(async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/documents/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("access_token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      setDocuments(getDocumentList(data));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load documents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select a PDF or TXT file first.");
      return;
    }

    const extension = selectedFile.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "txt"].includes(extension || "")) {
      setError("Only PDF and TXT files are supported.");
      return;
    }

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("access_token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSuccess("Document uploaded successfully!");
      setSelectedFile(null);

      const fileInput = document.getElementById(
        "document-file"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      await loadDocuments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Document upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setDeletingId(documentId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSuccess("Document deleted successfully.");
      setSearchResults([]);
      await loadDocuments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!searchQuery.trim()) {
      setError("Please enter something to search.");
      return;
    }

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setSearching(true);
    setError("");
    setSuccess("");
    setSearchResults([]);

    try {
      const response = await fetch(`${API_BASE_URL}/documents/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: searchQuery.trim(),
          n_results: 5,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      const results = Array.isArray(data)
        ? data
        : data.results ?? data.documents ?? data.chunks ?? [];

      setSearchResults(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Document search failed."
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <Link href="/dashboard" className={styles.backLink}>
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1>My Documents</h1>
            <p>Upload, manage, and search your knowledge base.</p>
          </div>

          <button
            className={styles.refreshButton}
            onClick={loadDocuments}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {error && (
          <div className={`${styles.message} ${styles.error}`}>
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className={`${styles.message} ${styles.success}`}>
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        <section className={styles.uploadCard}>
          <div className={styles.sectionHeading}>
            <div className={styles.headingIcon}>
              <Upload size={20} />
            </div>
            <div>
              <h2>Upload a Document</h2>
              <p>Add a document to your personal knowledge base.</p>
            </div>
          </div>

          <form onSubmit={handleUpload}>
            <label htmlFor="document-file" className={styles.fileInput}>
              <FileText size={28} />
              <span>
                {selectedFile
                  ? selectedFile.name
                  : "Choose a PDF or TXT file"}
              </span>
              <small>PDF and TXT files supported</small>
              <input
                id="document-file"
                type="file"
                accept=".pdf,.txt,application/pdf,text/plain"
                onChange={(event) =>
                  setSelectedFile(event.target.files?.[0] ?? null)
                }
              />
            </label>

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={!selectedFile || uploading}
            >
              {uploading ? (
                <>
                  <Loader2 className={styles.spin} size={18} />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Document
                </>
              )}
            </button>
          </form>
        </section>

        <section className={styles.searchCard}>
          <div className={styles.sectionHeading}>
            <div className={styles.headingIcon}>
              <Search size={20} />
            </div>
            <div>
              <h2>Search Your Documents</h2>
              <p>Find information inside your uploaded documents.</p>
            </div>
          </div>

          <form className={styles.searchForm} onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Ask something about your documents..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <button type="submit" disabled={searching}>
              {searching ? (
                <Loader2 className={styles.spin} size={18} />
              ) : (
                <Search size={18} />
              )}
              Search
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className={styles.results}>
              <h3>Search Results</h3>
              {searchResults.map((result, index) => {
                const metadata = result.metadata ?? {};
                const content =
                  result.content ??
                  result.text ??
                  (typeof result.document === "string"
                    ? result.document
                    : "");

                return (
                  <article className={styles.resultItem} key={result.id ?? index}>
                    <p>{String(content || "No text content returned.")}</p>
                    {typeof metadata.filename === "string" && (
                      <small>
                        Source: {metadata.filename}
                      </small>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {!searching &&
            searchResults.length === 0 &&
            searchQuery.trim() && (
              <p className={styles.emptySearch}>
                No results to display yet. Submit a search to see results.
              </p>
            )}
        </section>

        <section className={styles.documentsCard}>
          <div className={styles.sectionHeading}>
            <div className={styles.headingIcon}>
              <FileText size={20} />
            </div>
            <div>
              <h2>Uploaded Documents</h2>
              <p>{documents.length} document(s) in your knowledge base.</p>
            </div>
          </div>

          {loading ? (
            <div className={styles.loading}>
              <Loader2 className={styles.spin} size={25} />
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className={styles.empty}>
              <File size={36} />
              <h3>No documents yet</h3>
              <p>Upload your first PDF or TXT file to get started.</p>
            </div>
          ) : (
            <div className={styles.documentList}>
              {documents.map((document) => (
                <article
                  className={styles.documentItem}
                  key={document.document_id}
                >
                  <div className={styles.documentIcon}>
                    <FileText size={22} />
                  </div>

                  <div className={styles.documentInfo}>
                    <h3>{document.filename}</h3>
                    <p>
                      {document.status || "Uploaded"}
                      {document.created_at
                        ? ` • ${new Date(
                            document.created_at
                          ).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>

                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(document.document_id)}
                    disabled={deletingId === document.document_id}
                    title="Delete document"
                    type="button"
                  >
                    {deletingId === document.document_id ? (
                      <Loader2 className={styles.spin} size={18} />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
