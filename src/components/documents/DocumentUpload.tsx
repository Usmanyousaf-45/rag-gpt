"use client";

import { useState } from "react";

interface DocumentUploadProps {
  onUploaded?: () => void;
}

export default function DocumentUpload({
  onUploaded,
}: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleUpload() {
    if (!file) {
      setError("Please select a file.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "/api/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      // Read response as text first.
      // This prevents "Unexpected end of JSON input".
      const text = await response.text();

      let data: any = {};

      if (text.trim()) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            `Server returned invalid JSON: ${text}`
          );
        }
      }

     if (!response.ok) {
  console.error(
    "Upload API response:",
    data
  );

  throw new Error(
    data.error ||
      data.message ||
      `Upload failed (${response.status})`
  );
}

      setSuccess(
        "Document uploaded successfully."
      );

      setFile(null);

      onUploaded?.();
    } catch (error) {
      console.error(
        "Document upload error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <div>
        <h2 className="text-lg font-semibold text-white">
          Upload Document
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Upload a TXT or PDF document.
        </p>
      </div>

      <input
        type="file"
        accept=".txt,.pdf,text/plain,application/pdf"
        onChange={(event) => {
          setFile(
            event.target.files?.[0] ?? null
          );

          setError("");
          setSuccess("");
        }}
        className="block w-full text-sm text-zinc-400"
      />

      {file && (
        <p className="text-sm text-zinc-400">
          Selected:{" "}
          <span className="text-white">
            {file.name}
          </span>
        </p>
      )}

      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || uploading}
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {uploading
          ? "Uploading..."
          : "Upload Document"}
      </button>

      {error && (
        <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-900 bg-green-950/40 p-3 text-sm text-green-400">
          {success}
        </div>
      )}
    </div>
  );
}