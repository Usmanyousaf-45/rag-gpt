import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";


// ============================================
// GET SINGLE CONVERSATION
// ============================================

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  try {
    const { id } = await context.params;

    const conversation =
      await prisma.conversation.findUnique({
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

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          error: "Conversation not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      conversation,
      messages: conversation.Message,
    });
  } catch (error) {
    console.error(
      "GET CONVERSATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load conversation",
      },
      {
        status: 500,
      }
    );
  }
}


// ============================================
// DELETE CONVERSATION
// ============================================

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  try {
    const { id } = await context.params;

    await prisma.conversation.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Conversation permanently deleted",
    });
  } catch (error) {
    console.error(
      "DELETE CONVERSATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete conversation",
      },
      {
        status: 500,
      }
    );
  }
}