import { integer, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const conversations = sqliteTable("conversations", {
  id: text("id").primaryKey(),
  title: text("title"),
});

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id),
    senderId: text("sender_id").notNull(),
    isReceived: integer("is_received", { mode: "boolean" })
      .notNull()
      .default(false),
    textMsg: text("text_msg").notNull(),
    createdAt: integer("created_at").notNull(),
    status: text("status", { enum: ["Pending", "Delivered", "Sent", "Seen", "Error"] })
      .notNull()
      .default("Pending"),
  },
  (t) => [index("conv_created_idx").on(t.conversationId, t.createdAt)],
);

export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;