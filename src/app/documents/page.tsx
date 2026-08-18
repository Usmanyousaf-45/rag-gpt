import DocumentList from "@/components/documents/DocumentList";
import DocumentUpload from "@/components/documents/DocumentUpload";

export default function DocumentsPage() {
  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Documents
          </h1>

          <p className="mt-2 text-zinc-500">
            Manage your RAG knowledge base.
          </p>
        </div>

        <DocumentUpload />

        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">
            Your Documents
          </h2>

          <DocumentList />
        </div>
      </div>
    </main>
  );
}