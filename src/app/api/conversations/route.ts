import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";


// ============================================
// GET ALL CONVERSATIONS
// ============================================

export async function GET() {
  try {
    const conversations =
      await prisma.conversation.findMany({
        orderBy: {
          updatedAt: "desc",
        },
      });

    return NextResponse.json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.error(
      "GET CONVERSATIONS ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load conversations",
      },
      {
        status: 500,
      }
    );
  }
}


// ============================================
// CREATE CONVERSATION
// ============================================

export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    const title =
      typeof body.title === "string" &&
      body.title.trim()
        ? body.title.trim()
        : "New Chat";

    const conversation =
      await prisma.conversation.create({
        data: {
          id: crypto.randomUUID(),
          title,
          updatedAt: new Date(),
        },
      });

    return NextResponse.json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error(
      "CREATE CONVERSATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create conversation",
      },
      {
        status: 500,
      }
    );
  }
}