import Button from "../ui/Button";

export type DocumentItem = {
  id: string;
  name: string;
  content?: string;
  createdAt: string;
};

type DocumentCardProps = {
  document: DocumentItem;
  onDelete?: (id: string) => void;
};

export default function DocumentCard({
  document,
  onDelete,
}: DocumentCardProps) {
  const date = new Date(
    document.createdAt
  ).toLocaleDateString();

  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="min-w-0">
        <h3 className="truncate font-medium text-white">
          {document.name}
        </h3>

        <p className="mt-1 text-xs text-zinc-500">
          Added {date}
        </p>
      </div>

      {onDelete && (
        <Button
          variant="danger"
          onClick={() => onDelete(document.id)}
        >
          Delete
        </Button>
      )}
    </div>
  );
}