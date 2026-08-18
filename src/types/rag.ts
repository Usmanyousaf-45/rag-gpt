export type RAGSource = {
  id: string;
  documentId: string;
  content: string;
  similarity: number;
};

export type RAGResult = {
  answer: string;
  sources: RAGSource[];
};

export type RetrievedChunk = {
  id: string;
  documentId: string;
  content: string;
  similarity: number;
};