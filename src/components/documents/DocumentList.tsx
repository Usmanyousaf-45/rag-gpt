"use client";

import { useEffect, useState } from "react";

import DocumentCard, {
  type DocumentItem,
} from "./DocumentCard";

export default function DocumentList() {
  const [documents, setDocuments] = useState<DocumentItem[]>(
    []
  );

  const [loading, setLoading] = useState(true);

  async function fetchDocuments() {
    try {
      setLoading(true);

      const response = await fetch("/api/documents");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to load documents"
        );
      }

      setDocuments(data.documents || []);
    } catch (error) {
      console.error(
        "Documents fetch error:",
        error
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this document?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `/api/documents/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to delete document"
        );
      }

      // Database se delete hone ke baad hi UI se remove karo
      setDocuments((prev) =>
        prev.filter(
          (document) => document.id !== id
        )
      );

      console.log(
        "Document permanently deleted:",
        id
      );
    } catch (error) {
      console.error(
        "Document delete error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete document"
      );
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-sm text-zinc-500">
        Loading documents...
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center">
        <p className="text-zinc-500">
          No documents found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((document) => (
        <DocumentCard
          key={document.id}
          document={document}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}