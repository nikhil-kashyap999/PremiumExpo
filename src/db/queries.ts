import { and, desc, eq, lt } from "drizzle-orm";
import { db } from "./client";
import { conversations, messages, NewMessage } from "./schema";
import { Status } from "@/types/BareMessageType";

/** Persist messages and guarantee their parent conversation exists first. */
export async function saveMessages(input: NewMessage | NewMessage[]) {
  const items = Array.isArray(input) ? input : [input];
  if (items.length === 0) return;

  await db.transaction(async (tx) => {
    const conversationIds = [...new Set(items.map((message) => message.conversationId))];
    for (const id of conversationIds) {
      await tx
        .insert(conversations)
        .values({ id, title: null })
        .onConflictDoNothing()
        .run();
    }

    for (const message of items) {
      await tx
        .insert(messages)
        .values(message)
        .onConflictDoUpdate({
          target: messages.id,
          set: {
            conversationId: message.conversationId,
            senderId: message.senderId,
            isReceived: message.isReceived,
            textMsg: message.textMsg,
            createdAt: message.createdAt,
            status: message.status,
          },
        })
        .run();
    }
  });
}

export async function getMessages(
  conversationId: string,
  before?: number,
  limit = 30,
) {
  const rows = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversationId),
        before ? lt(messages.createdAt, before) : undefined,
      ),
    )
    // Select the newest page, then return it oldest-to-newest for the chat list.
    .orderBy(desc(messages.createdAt))
    .limit(limit);

  return rows.reverse();
}

export async function deleteAllMessages(conversationId: string) {
  return db
    .delete(messages)
    .where(eq(messages.conversationId, conversationId))
    .run();
}

export async function updateMessageStatusInDb(msgid: string, status: Status) {
  await db.update(messages).set({ status }).where(eq(messages.id, msgid));
}
