import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

type RouteContext = {
  params: Promise<{
    conversationId: string;
  }>;
};

// ============================================================
// GET CHAT HISTORY
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { conversationId } =
      await context.params;

    if (!conversationId) {
      return NextResponse.json(
        {
          error:
            "Conversation ID is required",
        },
        {
          status: 400,
        }
      );
    }

    const conversation =
      await prisma.conversation.findUnique({
        where: {
          id: conversationId,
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
          error:
            "Conversation not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,

      conversationId:
        conversation.id,

      title:
        conversation.title,

      messages:
        conversation.Message,
    });
  } catch (error) {
    console.error(
      "GET CHAT HISTORY ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Failed to load chat history",
      },
      {
        status: 500,
      }
    );
  }
}

// ============================================================
// DELETE CHAT HISTORY
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { conversationId } =
      await context.params;

    if (!conversationId) {
      return NextResponse.json(
        {
          error:
            "Conversation ID is required",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.conversation.delete({
      where: {
        id: conversationId,
      },
    });

    return NextResponse.json({
      success: true,

      message:
        "Conversation deleted permanently",
    });
  } catch (error) {
    console.error(
      "DELETE CHAT ERROR:",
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