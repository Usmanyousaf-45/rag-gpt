import "pdf-parse/worker";
import { getPath } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

PDFParse.setWorker(getPath());

export async function loadDocument(file: File): Promise<string> {
  const buffer = Buffer.from(
    await file.arrayBuffer()
  );

  // TXT
  if (
    file.type === "text/plain" ||
    file.name.toLowerCase().endsWith(".txt")
  ) {
    return buffer.toString("utf-8");
  }

  // PDF
  if (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  ) {
    const parser = new PDFParse({
      data: buffer,
    });

    try {
      const result = await parser.getText();

      return result.text.trim();
    } finally {
      await parser.destroy();
    }
  }

  throw new Error(
    "Unsupported file type. Only TXT and PDF are supported."
  );
}