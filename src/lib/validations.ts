import { z } from "zod";

export const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(5000, "Message is too long"),

  conversationId: z
    .string()
    .uuid()
    .optional(),
});

export const documentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Document name is required")
    .max(255, "Document name is too long"),

  content: z
    .string()
    .min(1, "Document content is required"),
});

export type ChatInput = z.infer<
  typeof chatSchema
>;

export type DocumentInput = z.infer<
  typeof documentSchema
>;