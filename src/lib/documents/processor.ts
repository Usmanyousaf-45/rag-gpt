import { prisma } from "@/lib/db/prisma";
import { generateEmbedding } from "@/lib/ai/embeddings";
import { chunkText } from "./chunker";

export async function processDocument(
  documentId: string,
  content: string
) {
  console.log("========== PROCESS START ==========");
  console.log("Document ID:", documentId);
  console.log("Content length:", content.length);

  if (!content || !content.trim()) {
    throw new Error(
      "Document does not contain readable text"
    );
  }

  // -----------------------------------------
  // 1. Chunk document
  // -----------------------------------------

  const chunks = chunkText(content);

  console.log("Chunks generated:", chunks.length);

  if (chunks.length === 0) {
    throw new Error(
      "Document does not contain readable text"
    );
  }

  // -----------------------------------------
  // 2. Update document content
  // -----------------------------------------

  await prisma.document.update({
    where: {
      id: documentId,
    },
    data: {
      content,
      updatedAt: new Date(),
    },
  });

  console.log("Document content saved");

  // -----------------------------------------
  // 3. Generate embeddings + save chunks
  // -----------------------------------------

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    console.log(
      `Processing chunk ${i + 1}/${chunks.length}`
    );

    const embedding = await generateEmbedding(chunk);

    console.log(
      `Embedding generated: ${embedding.length} dimensions`
    );

    if (embedding.length !== 3072) {
      throw new Error(
        `Invalid embedding dimension: ${embedding.length}. Expected 3072.`
      );
    }

    const vector = `[${embedding.join(",")}]`;

    const chunkId = crypto.randomUUID();

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO "DocumentChunk"
      (
        "id",
        "documentId",
        "content",
        "chunkIndex",
        "embedding",
        "createdAt"
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4,
        $5::vector,
        CURRENT_TIMESTAMP
      )
      `,
      chunkId,
      documentId,
      chunk,
      i,
      vector
    );
  }

  console.log("========== PROCESS COMPLETE ==========");
  console.log("Chunks created:", chunks.length);

  return {
    documentId,
    chunksCreated: chunks.length,
  };
}