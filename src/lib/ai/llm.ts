import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured");
}

const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
  model: "gemini-3.6-flash",
  generationConfig: {
    temperature: 0.5,
    maxOutputTokens: 1000,
  },
});

export async function generateAnswer(
  prompt: string
): Promise<string> {
  const result = await model.generateContent(prompt);

  return result.response.text();
}