"use client";

import {
  FormEvent,
  useState,
} from "react";

import Button from "../ui/Button";
import Input from "../ui/Input";

type ChatInputProps = {
  onSend: (message: string) => Promise<void> | void;
  loading?: boolean;
};

export default function ChatInput({
  onSend,
  loading = false,
}: ChatInputProps) {
  const [input, setInput] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const message = input.trim();

    if (!message || loading) {
      return;
    }

    setInput("");

    await onSend(message);
  }

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 p-4">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-4xl gap-3"
      >
        <Input
          value={input}
          onChange={(event) =>
            setInput(event.target.value)
          }
          placeholder="Message your AI..."
          disabled={loading}
        />

        <Button
          type="submit"
          disabled={loading || !input.trim()}
        >
          {loading ? "..." : "Send"}
        </Button>
      </form>

      <p className="mx-auto mt-2 max-w-4xl text-center text-xs text-zinc-600">
        AI can make mistakes. Check important information.
      </p>
    </div>
  );
}