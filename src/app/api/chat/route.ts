import {
  NextRequest,
  NextResponse,
} from "next/server";

import { prisma } from "@/lib/db/prisma";
import { generateRagAnswer } from "@/lib/ai/rag";
import { MessageRole } from "@/generated/prisma/client";

export async function POST(
  request: NextRequest
) {
  try {
    const body =
      await request.json();

    const message =
      body.message?.trim();

    const conversationId =
      body.conversationId;

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Message is required",
        },
        {
          status: 400,
        }
      );
    }

    let currentConversationId =
      conversationId;

    // ==========================================
    // CREATE CONVERSATION
    // ==========================================

    if (!currentConversationId) {
      const conversation =
        await prisma.conversation.create({
          data: {
            id: crypto.randomUUID(),

            title:
              message.length > 60
                ? `${message.substring(
                    0,
                    60
                  )}...`
                : message,

            updatedAt: new Date(),
          },
        });

      currentConversationId =
        conversation.id;
    }

    // ==========================================
    // GET PREVIOUS HISTORY
    // ==========================================

    const previousMessages =
      await prisma.message.findMany({
        where: {
          conversationId:
            currentConversationId,
        },

        orderBy: {
          createdAt: "desc",
        },

        take: 12,
      });

    const history =
      previousMessages
        .reverse()
        .filter(
          (item) =>
            item.role ===
              MessageRole.USER ||
            item.role ===
              MessageRole.ASSISTANT
        )
        .map((item) => ({
          role:
            item.role ===
            MessageRole.USER
              ? ("USER" as const)
              : ("ASSISTANT" as const),

          content: item.content,
        }));

    // ==========================================
    // SAVE USER MESSAGE
    // ==========================================

    await prisma.message.create({
      data: {
        id: crypto.randomUUID(),

        conversationId:
          currentConversationId,

        role: MessageRole.USER,

        content: message,
      },
    });

    // ==========================================
    // GENERATE AI ANSWER
    // ==========================================

    const result =
      await generateRagAnswer(
        message,
        history
      );

    // ==========================================
    // SAVE ASSISTANT MESSAGE
    // ==========================================

    const assistantMessage =
      await prisma.message.create({
        data: {
          id: crypto.randomUUID(),

          conversationId:
            currentConversationId,

          role:
            MessageRole.ASSISTANT,

          content: result.answer,
        },
      });

    // ==========================================
    // UPDATE CONVERSATION
    // ==========================================

    await prisma.conversation.update({
      where: {
        id: currentConversationId,
      },

      data: {
        updatedAt: new Date(),
      },
    });

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json({
      success: true,

      conversationId:
        currentConversationId,

      message: assistantMessage,

      answer: result.answer,

      sources:
        result.sources.map(
          (source) => ({
            id: source.id,

            documentId:
              source.documentId,

            chunkIndex:
              source.chunkIndex,

            distance:
              source.distance,
          })
        ),
    });
  } catch (error) {
    console.error(
      "Chat API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Failed to generate answer",
      },
      {
        status: 500,
      }
    );
  }
}