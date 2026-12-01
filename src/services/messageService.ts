import { axiosApi } from "@/services/axiosApi";
import { Message, NewMessage } from "@/db/schema";
import { getConversationId, toMillis } from "@/utils/chat-store.utils";

type ServerMessage = {
  id?: string;
  _id?: string;
  messageid?: string;
  messageId?: string;
  senderId?: string;
  senderid?: string;
  receiverId?: string;
  receiverid?: string;
  message?: string;
  text?: string;
  createdAt?: number | string;
  status?: NewMessage["status"];
};

const extractMessages = (payload: unknown): ServerMessage[] => {
  if (Array.isArray(payload)) return payload as ServerMessage[];
  if (!payload || typeof payload !== "object") return [];
  const response = payload as {
    items?: unknown;
    messages?: unknown;
    data?: unknown;
    res?: unknown;
  };
  if (Array.isArray(response.items)) return response.items as ServerMessage[];
  if (Array.isArray(response.messages)) return response.messages as ServerMessage[];
  if (Array.isArray(response.res)) return response.res as ServerMessage[];
  if (Array.isArray(response.data)) return response.data as ServerMessage[];
  if (response.data && typeof response.data === "object") {
    return extractMessages(response.data);
  }
  return [];
};

export async function fetchConversationMessages(
  userId: string,
  conversationId: string,
  after?: string,
): Promise<NewMessage[]> {
  const { data } = await axiosApi.get("/api/message/after", {
    params: { conversationId, limit: 50, ...(after ? { after } : {}) },
  });

  return extractMessages(data)
    .map((message): NewMessage | null => {
      const senderId = message.senderId ?? message.senderid;
      const receiverId = message.receiverId ?? message.receiverid;
      const textMsg = message.message ?? message.text;
      const id = message.id ?? message._id ?? message.messageid ?? message.messageId;
      if (!id || !senderId || !receiverId || typeof textMsg !== "string") return null;

      return {
        id,
        conversationId: getConversationId(senderId, receiverId),
        senderId,
        isReceived: senderId !== userId,
        textMsg,
        createdAt: toMillis(message.createdAt),
        status: message.status ?? (senderId === userId ? "Sent" : "Delivered"),
      };
    })
    .filter((message): message is NewMessage => message !== null)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export const getLatestSyncedMessageId = (cached: Message[]) =>
  cached.findLast((message) => message.status !== "Pending" && message.status !== "Error")?.id;
