"use client";

import type { ChatMessage } from "@/types/chat";

interface MessageProps {
  message: ChatMessage;
}

export default function Message({
  message,
}: MessageProps) {
  const isUser = message.role === "USER";

  return (
    <div
      className={`flex w-full ${
        isUser
          ? "justify-end"
          : "justify-start"
      }`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-zinc-800 text-zinc-100"
        }`}
      >
        <div className="mb-1 text-xs font-semibold opacity-60">
          {isUser ? "You" : "Assistant"}
        </div>

        <div className="whitespace-pre-wrap text-sm leading-6">
          {message.content}
        </div>
      </div>
    </div>
  );
}