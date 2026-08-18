import { prisma } from "@/lib/db/prisma";
import { generateEmbedding } from "./embeddings";
import { generateAnswer } from "./llm";
import { createRagPrompt } from "./prompts";

type RetrievedChunk = {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  distance: number;
};

type ChatHistoryItem = {
  role: "USER" | "ASSISTANT";
  content: string;
};

export async function searchSimilarChunks(
  query: string,
  limit = 3
): Promise<RetrievedChunk[]> {
  const start = Date.now();

  console.log(
    "🔎 Generating query embedding..."
  );

  const embeddingStart = Date.now();

  const embedding =
    await generateEmbedding(query);

  console.log(
    `⏱️ Query embedding: ${
      Date.now() - embeddingStart
    }ms`
  );

  const vector = `[${embedding.join(",")}]`;

  console.log(
    "🔎 Searching vector database..."
  );

  const dbStart = Date.now();

  const chunks =
    await prisma.$queryRawUnsafe<
      RetrievedChunk[]
    >(
      `
      SELECT
        "id",
        "documentId",
        "content",
        "chunkIndex",
        ("embedding" <=> $1::vector) AS distance
      FROM "DocumentChunk"
      WHERE "embedding" IS NOT NULL
      ORDER BY "embedding" <=> $1::vector
      LIMIT $2
      `,
      vector,
      limit
    );

  console.log(
    `⏱️ Vector search: ${
      Date.now() - dbStart
    }ms`
  );

  console.log(
    `📚 Chunks found: ${chunks.length}`
  );

  console.log(
    `⏱️ Retrieval total: ${
      Date.now() - start
    }ms`
  );

  return chunks;
}

export async function generateRagAnswer(
  question: string,
  history: ChatHistoryItem[] = []
): Promise<{
  answer: string;
  sources: RetrievedChunk[];
}> {
  const totalStart = Date.now();

  console.log(
    "========== RAG START =========="
  );

  let chunks: RetrievedChunk[] = [];

  try {
    chunks =
      await searchSimilarChunks(
        question,
        3
      );
  } catch (error) {
    console.error(
      "Vector search failed:",
      error
    );

    // Important:
    // Even if vector search fails,
    // AI can still answer normally.
    chunks = [];
  }

  const context =
    chunks.length > 0
      ? chunks
          .map(
            (chunk, index) =>
              `[Source ${
                index + 1
              }]\n${chunk.content}`
          )
          .join("\n\n")
      : "";

  console.log(
    "📄 Context length:",
    context.length
  );

  console.log(
    "🧠 History messages:",
    history.length
  );

  const prompt = createRagPrompt(
    question,
    context
  );

  console.log(
    "🤖 Calling Gemini..."
  );

  const llmStart = Date.now();

  const answer =
    await generateAnswer(prompt);

  console.log(
    `⏱️ Gemini generation: ${
      Date.now() - llmStart
    }ms`
  );

  console.log(
    `⏱️ TOTAL RAG: ${
      Date.now() - totalStart
    }ms`
  );

  console.log(
    "========== RAG END =========="
  );

  return {
    answer,
    sources: chunks,
  };
}