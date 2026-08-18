import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

export async function DELETE(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;

    console.log(
      "========== DOCUMENT DELETE =========="
    );

    console.log(
      "Document ID:",
      id
    );

    // Check whether document exists
    const document =
      await prisma.document.findUnique({
        where: {
          id,
        },
      });

    if (!document) {
      console.log(
        "Document not found:",
        id
      );

      return NextResponse.json(
        {
          success: false,
          error: "Document not found",
        },
        {
          status: 404,
        }
      );
    }

    console.log(
      "Deleting document:",
      document.name
    );

    // Delete document.
    //
    // DocumentChunk has onDelete: Cascade,
    // so all chunks and their embeddings
    // will also be deleted.
    await prisma.document.delete({
      where: {
        id,
      },
    });

    console.log(
      "Document permanently deleted:",
      id
    );

    console.log(
      "======================================"
    );

    return NextResponse.json({
      success: true,
      message:
        "Document permanently deleted",
      documentId: id,
    });
  } catch (error) {
    console.error(
      "DOCUMENT DELETE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete document",
      },
      {
        status: 500,
      }
    );
  }
}