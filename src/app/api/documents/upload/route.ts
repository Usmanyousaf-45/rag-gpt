import { NextResponse } from "next/server";

import { createDocument } from "@/lib/db/queries";
import { loadDocument } from "@/lib/documents/loader";
import { processDocument } from "@/lib/documents/processor";

export async function POST(request: Request) {
  try {
    console.log("UPLOAD API CALLED");

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "No file uploaded",
        },
        { status: 400 }
      );
    }

    console.log("FILE NAME:", file.name);
    console.log("FILE SIZE:", file.size);
    console.log("FILE TYPE:", file.type);

    // -----------------------------------------
    // 1. Extract text from TXT/PDF
    // -----------------------------------------

    const text = await loadDocument(file);

    console.log("EXTRACTED TEXT LENGTH:", text.length);

    if (!text.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not extract readable text from document",
        },
        { status: 400 }
      );
    }

    // -----------------------------------------
    // 2. Create Document in PostgreSQL
    // -----------------------------------------

    const document = await createDocument(
      file.name,
      text
    );

    console.log(
      "DOCUMENT CREATED:",
      document.id
    );

    // -----------------------------------------
    // 3. Chunk + Generate Embeddings
    // -----------------------------------------

    const result = await processDocument(
      document.id,
      text
    );

    console.log(
      "CHUNKS CREATED:",
      result.chunksCreated
    );

    // -----------------------------------------
    // 4. Return success
    // -----------------------------------------

    return NextResponse.json({
      success: true,
      message: "Document uploaded and processed successfully",
      documentId: document.id,
      file: file.name,
      chunksCreated: result.chunksCreated,
    });
  } catch (error) {
    console.error("UPLOAD ROUTE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}