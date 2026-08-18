export type Document = {
  id: string;
  name: string;
  content?: string;
  createdAt: string;
  updatedAt?: string;
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  createdAt: string;
};