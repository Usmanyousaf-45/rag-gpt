"use client";

import { useEffect, useState } from "react";

import ChatInput from "./ChatInput";
import MessageList from "./MessageList";
import type { ChatMessage } from "@/types/chat";

type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [conversations, setConversations] = useState<
    Conversation[]
  >([]);

  const [conversationId, setConversationId] = useState<
    string | undefined
  >();

  const [loading, setLoading] = useState(false);

  const [historyLoading, setHistoryLoading] =
    useState(true);

  // ============================================
  // LOAD ALL CONVERSATIONS
  // ============================================

  async function loadConversations() {
    try {
      setHistoryLoading(true);

      const response = await fetch(
        "/api/conversations",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to load conversations"
        );
      }

      setConversations(
        data.conversations || []
      );
    } catch (error) {
      console.error(
        "Conversation history error:",
        error
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  // ============================================
  // LOAD SINGLE CONVERSATION
  // ============================================

  async function loadConversation(id: string) {
    try {
      setLoading(true);

      const response = await fetch(
        `/api/conversations/${id}`,
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to load conversation"
        );
      }

      const loadedMessages: ChatMessage[] = (
        data.conversation?.Message || []
      ).map((message: any) => ({
        id: message.id,
        conversationId:
          message.conversationId,
        role: message.role,
        content: message.content,
        createdAt: message.createdAt,
      }));

      setConversationId(id);
      setMessages(loadedMessages);
    } catch (error) {
      console.error(
        "Load conversation error:",
        error
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // NEW CHAT
  // ============================================

  function handleNewChat() {
    setConversationId(undefined);
    setMessages([]);
  }

  // ============================================
  // DELETE CHAT
  // ============================================

  async function handleDeleteChat(id?: string) {
    const targetId =
      id || conversationId;

    if (!targetId) {
      return;
    }

    const confirmed = window.confirm(
      "Delete this chat permanently?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `/api/conversations/${targetId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to delete chat"
        );
      }

      // Remove from sidebar
      setConversations((prev) =>
        prev.filter(
          (conversation) =>
            conversation.id !== targetId
        )
      );

      // If current chat was deleted
      if (
        targetId === conversationId
      ) {
        setConversationId(undefined);
        setMessages([]);
      }
    } catch (error) {
      console.error(
        "Delete chat error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete chat"
      );
    }
  }

  // ============================================
  // SEND MESSAGE
  // ============================================

  async function handleSend(
    content: string
  ) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),

      conversationId:
        conversationId ?? "",

      role: "USER",

      content,

      createdAt: new Date(),
    };

    // Show immediately
    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    setLoading(true);

    try {
      const response = await fetch(
        "/api/chat",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            message: content,
            conversationId,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Something went wrong"
        );
      }

      // Save conversation ID
      if (data.conversationId) {
        setConversationId(
          data.conversationId
        );
      }

      // Add assistant response
      if (data.message) {
        const assistantMessage: ChatMessage =
          {
            id: data.message.id,

            conversationId:
              data.message
                .conversationId,

            role:
              data.message.role,

            content:
              data.message.content,

            createdAt:
              data.message.createdAt,
          };

        setMessages((prev) => [
          ...prev,
          assistantMessage,
        ]);
      }

      // Refresh sidebar
      await loadConversations();
    } catch (error) {
      console.error(
        "Chat error:",
        error
      );

      const errorText =
        error instanceof Error
          ? error.message
          : "Failed to generate an answer";

      const errorMessage: ChatMessage =
        {
          id: crypto.randomUUID(),

          conversationId:
            conversationId ?? "",

          role: "ASSISTANT",

          content: errorText,

          createdAt: new Date(),
        };

      setMessages((prev) => [
        ...prev,
        errorMessage,
      ]);
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // INITIAL LOAD
  // ============================================

  useEffect(() => {
    loadConversations();
  }, []);

  // ============================================
  // UI
  // ============================================

  return (
    <div className="flex h-screen bg-zinc-950 text-white">

      {/* ========================================
          SIDEBAR
      ======================================== */}

      <aside className="hidden w-72 flex-col border-r border-zinc-800 bg-zinc-900 md:flex">

        {/* New Chat */}
        <div className="border-b border-zinc-800 p-4">
          <button
            onClick={handleNewChat}
            className="w-full rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            + New Chat
          </button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto p-3">

          <div className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Chat History
          </div>

          {historyLoading ? (
            <div className="px-2 py-3 text-sm text-zinc-500">
              Loading history...
            </div>
          ) : conversations.length ===
            0 ? (
            <div className="px-2 py-3 text-sm text-zinc-500">
              No previous chats
            </div>
          ) : (
            <div className="space-y-1">

              {conversations.map(
                (conversation) => (
                  <div
                    key={
                      conversation.id
                    }
                    className={`group flex items-center gap-1 rounded-lg ${
                      conversationId ===
                      conversation.id
                        ? "bg-zinc-800"
                        : "hover:bg-zinc-800"
                    }`}
                  >

                    {/* Conversation */}
                    <button
                      onClick={() =>
                        loadConversation(
                          conversation.id
                        )
                      }
                      className="min-w-0 flex-1 px-3 py-2 text-left"
                    >
                      <div className="truncate text-sm text-zinc-200">
                        {
                          conversation.title
                        }
                      </div>

                      <div className="mt-1 text-[10px] text-zinc-500">
                        {new Date(
                          conversation.updatedAt
                        ).toLocaleString()}
                      </div>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() =>
                        handleDeleteChat(
                          conversation.id
                        )
                      }
                      className="mr-1 rounded-md px-2 py-1 text-xs text-zinc-500 opacity-0 transition hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                      title="Delete chat"
                    >
                      ×
                    </button>

                  </div>
                )
              )}

            </div>
          )}
        </div>
      </aside>

      {/* ========================================
          MAIN CHAT
      ======================================== */}

      <div className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <header className="border-b border-zinc-800 px-6 py-3">
          <div className="mx-auto flex max-w-4xl items-center justify-between">

            <div>
              <h1 className="text-lg font-semibold">
                RAG Chatbot
              </h1>

              <p className="text-xs text-zinc-500">
                AI + Your Documents
              </p>
            </div>

            <div className="flex gap-2">

              <button
                onClick={handleNewChat}
                className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800"
              >
                New Chat
              </button>

              {conversationId && (
                <button
                  onClick={() =>
                    handleDeleteChat()
                  }
                  className="rounded-lg border border-red-800 px-3 py-2 text-xs text-red-400 transition hover:bg-red-950"
                >
                  Delete Chat
                </button>
              )}

            </div>
          </div>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto">

          <div className="mx-auto min-h-full max-w-4xl px-6 py-6">

            {messages.length === 0 ? (
              <div className="flex min-h-[60vh] items-center justify-center">

                <div className="max-w-md text-center">

                  <h2 className="text-2xl font-semibold">
                    How can I help you?
                  </h2>

                  <p className="mt-3 text-sm text-zinc-500">
                    Ask questions about your
                    uploaded documents, or ask
                    me anything else.
                  </p>

                </div>

              </div>
            ) : (
              <MessageList
                messages={messages}
              />
            )}

          </div>

        </main>

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          loading={loading}
        />

      </div>
    </div>
  );
}