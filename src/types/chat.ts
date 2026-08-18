export type ChatRole =
  | "USER"
  | "ASSISTANT"
  | "SYSTEM";

export type ChatMessage = {
  id: string;
  conversationId: string;
  role: ChatRole;
  content: string;
  createdAt: string | Date;
};

export type ConversationItem = {
  id: string;
  title: string;
  createdAt: string | Date;
  updatedAt: string | Date;
};