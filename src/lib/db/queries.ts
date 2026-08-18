import { prisma } from "./prisma";

// ============================================
// CONVERSATIONS
// ============================================

export async function createConversation(
  title: string = "New Chat"
) {
  return prisma.conversation.create({
    data: {
      id: crypto.randomUUID(),
      title,
      updatedAt: new Date(),
    },
  });
}

export async function getConversations() {
  return prisma.conversation.findMany({
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function getConversation(
  id: string
) {
  return prisma.conversation.findUnique({
    where: {
      id,
    },
    include: {
      Message: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });
}

// ============================================
// DOCUMENTS
// ============================================

export async function createDocument(
  name: string,
  content: string
) {
  return prisma.document.create({
    data: {
      id: crypto.randomUUID(),
      name,
      content,
      updatedAt: new Date(),
    },
  });
}

export async function getDocuments() {
  return prisma.document.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getDocument(
  id: string
) {
  return prisma.document.findUnique({
    where: {
      id,
    },
    include: {
      DocumentChunk: {
        orderBy: {
          chunkIndex: "asc",
        },
      },
    },
  });
}

export async function deleteDocument(
  id: string
) {
  return prisma.document.delete({
    where: {
      id,
    },
  });
}

// ============================================
// DOCUMENT CHUNKS
// ============================================

export async function createDocumentChunk(
  documentId: string,
  content: string,
  chunkIndex: number
) {
  return prisma.documentChunk.create({
    data: {
      id: crypto.randomUUID(),
      documentId,
      content,
      chunkIndex,
    },
  });
}

export async function getDocumentChunks(
  documentId: string
) {
  return prisma.documentChunk.findMany({
    where: {
      documentId,
    },
    orderBy: {
      chunkIndex: "asc",
    },
  });
}

// ============================================
// MESSAGES
// ============================================

export async function createMessage(
  conversationId: string,
  role: "USER" | "ASSISTANT" | "SYSTEM",
  content: string
) {
  return prisma.message.create({
    data: {
      id: crypto.randomUUID(),
      conversationId,
      role,
      content,
    },
  });
}

export async function getMessages(
  conversationId: string
) {
  return prisma.message.findMany({
    where: {
      conversationId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}