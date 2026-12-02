import { updateMessageStatusInDb } from "@/db/queries";
import { useAuthStore } from "@/store/auth-store";
import { ChatRoomStore } from "@/store/chat-store";
import { ContactStore } from "@/store/contacts-store";
import { useNotificationStore, UserInfoType } from "@/store/notification-store";
import { useSocketStore } from "@/store/socketStore";
import { IncomingMessageType, Status } from "@/types/BareMessageType";
import { Socket } from "socket.io-client";
import { sendMessageStatus } from "./emitters";
import { SERVER_EVENTS } from "./events";

interface PresencePayload {
  userid: string;
  isActive: boolean;
}

interface MessageStatusPayload {
  messageid: string;
  receiverid: string;
  status: Status;
  senderid?: string;
}

const socketStatusHandlers = {
  onConnect(socket: Socket) {
    // console.log("Connected:", socket.id);
    useSocketStore.getState().setStatus("connected");
  },

  onDisconnect(reason: string) {
    // console.log("Disconnected:", reason);
    useSocketStore
      .getState()
      .setStatus(reason === "io client disconnect" ? "disconnected" : "connecting");
  },

  onConnectError(error: Error) {
    // console.log("Connection error:", error.message);
    useSocketStore.getState().setStatus("connecting");
  },
};

const isValidIncomingMessage = (message: IncomingMessageType) =>
  Boolean(message?.senderid) &&
  Boolean(message?.receiverid) &&
  typeof message?.message === "string";

const isValidStatus = (status: Status) =>
  ["Pending", "Delivered", "Seen", "Sent", "Error"].includes(status);

export function registerSocketListeners(socket: Socket) {
  const onNewMessage = (message: IncomingMessageType) => {
    if (!isValidIncomingMessage(message)) {
      console.warn("Invalid message payload:", message);
      return;
    }

    const authState = useAuthStore.getState();
    const isChattingWithSender = message.senderid === authState.participant?._id;

    if (!isChattingWithSender) {
      const contact = ContactStore.getState().getContact(message.senderid);
      useNotificationStore.getState().showModal(
        {
          username: contact?.username ?? "Unknown contact",
          avatarUrl: contact?.avatarUrl ?? null,
        },
        "new message",
      );
    }

    ChatRoomStore.getState().handleIncomingMessage(message);

    const status: Status = isChattingWithSender ? "Seen" : "Delivered";
    sendMessageStatus({
      messageid: message.messageid,
      receiverid: message.senderid,
      status,
    });

    void updateMessageStatusInDb(message.messageid, status);
  };

  const onPresenceUpdate = (presence: PresencePayload) => {
    if (!presence?.userid || typeof presence.isActive !== "boolean") {
      console.warn("Invalid presence payload:", presence);
      return;
    }

    ContactStore.getState().updateContactPresence(presence);
  };

  const onInviteNotification = (user: UserInfoType) => {
    useNotificationStore.getState().showModal(
      { username: user.username, avatarUrl: user.avatarUrl },
      "invite notification",
    );
  };

  const onMessageStatus = (payload: MessageStatusPayload) => {
    if (
      !payload?.messageid ||
      typeof payload.status !== "string" ||
      !isValidStatus(payload.status)
    ) {
      console.warn("Invalid message status payload:", payload);
      return;
    }

    ChatRoomStore.getState().updateMessageStatus(payload.messageid, payload.status);
    void updateMessageStatusInDb(payload.messageid, payload.status);
  };

  const onMessageError = (error: unknown) => {
    console.error("Message error:", error);
  };

  const listenerMap = new Map<string, (...args: any[]) => void>([
    ["connect", (...args) => socketStatusHandlers.onConnect(socket)],
    ["disconnect", (...args) => socketStatusHandlers.onDisconnect(args[0])],
    ["connect_error", (...args) => socketStatusHandlers.onConnectError(args[0])],
    [SERVER_EVENTS.MESSAGE_NEW, onNewMessage],
    [SERVER_EVENTS.MESSAGE_ACK, onMessageStatus],
    [SERVER_EVENTS.PRESENCE_UPDATE, onPresenceUpdate],
    [SERVER_EVENTS.MESSAGE_STATUS, onMessageStatus],
    [SERVER_EVENTS.INVITE_NOTIFICATION, onInviteNotification],
    [SERVER_EVENTS.MESSAGE_ERROR, onMessageError],
  ]);

  listenerMap.forEach((handler, event) => socket.on(event, handler));

  return () => {
    listenerMap.forEach((handler, event) => socket.off(event, handler));
  };
}

// Backwards-compatible export for existing imports.
export const registerSocketListners = registerSocketListeners;