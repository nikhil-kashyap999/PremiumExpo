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

export function registerSocketListners(socket: Socket) {
  const onConnect = () => {
    console.log("connected : ", socket.id);
    useSocketStore.getState().setStatus("connected");
  };
  const onDisconnect = (reason: string) => {
    console.log("Disconnected:", reason);
    useSocketStore.getState().setStatus(
      reason === "io client disconnect" ? "disconnected" : "connecting",
    );
  };
  const onConnectError = (err: Error) => {
    console.log("Connection error:", err.message);
    useSocketStore.getState().setStatus("connecting");
  };
  const onNewMessage = (msg: IncomingMessageType) => {
    if (!msg?.senderid || !msg?.receiverid || typeof msg.message !== "string") {
      console.warn("Invalid message payload:", msg);
      return;
    }
    // if sender is not the one whom user chatting with show notification
    if (msg.senderid !== useAuthStore.getState().participant?._id) {
      const contact = ContactStore.getState().getContact(msg.senderid);
      useNotificationStore.getState().showModal(
        {
          username: contact?.username ?? "username",
          avatarUrl: contact?.avatarUrl ?? null,
        },
        "new message",
      );
    }
    ChatRoomStore.getState().handleIncomingMessage(msg);
    const determinedMessageStatus: Status = msg.senderid === useAuthStore.getState().participant?._id ? "Seen" : "Delivered";
    sendMessageStatus({ messageid: msg.messageid, receiverid: msg.senderid, status: determinedMessageStatus })
    updateMessageStatusInDb(msg.messageid, determinedMessageStatus);
  };
  const onPresence = (contact: { userid: string; isActive: boolean }) => {
    ContactStore.getState().updateContactPresence(contact);
  };
  const onInviteNotification = (obj: UserInfoType) => {
    useNotificationStore
      .getState()
      .showModal(
        { username: obj.username, avatarUrl: obj.avatarUrl },
        "invite notification",
      );
  };
  const onMessageAck = async (payload: {
    messageid: string;
    receiverid: string;
    status: Status;
  }) => {
    ChatRoomStore.getState().updateMessageStatus(payload.messageid, payload.status);
    updateMessageStatusInDb(payload.messageid, payload.status);
  }
  const onMessageStatus = async (payload: {
    messageid: string,
    receiverid: string,
    status: Status,
    senderid: string,
  }) => {
    ChatRoomStore.getState().updateMessageStatus(payload.messageid, payload.status);
    updateMessageStatusInDb(payload.messageid, payload.status);
  }

  socket.on("connect", onConnect);
  socket.on("disconnect", onDisconnect);
  socket.on(SERVER_EVENTS.MESSAGE_NEW, onNewMessage);
  socket.on(SERVER_EVENTS.MESSAGE_ACK, onMessageAck);
  socket.on(SERVER_EVENTS.PRESENCE_UPDATE, onPresence);
  socket.on(SERVER_EVENTS.MESSAGE_STATUS, onMessageStatus);
  socket.on(SERVER_EVENTS.INVITE_NOTIFICATION, onInviteNotification);
  socket.on(SERVER_EVENTS.MESSAGE_ERROR, (data) => { console.log("Message Error : ", data) })
  socket.on("connect_error", onConnectError);

  return () => {
    socket.off("connect", onConnect);
    socket.off("disconnect", onDisconnect);
    socket.off(SERVER_EVENTS.MESSAGE_NEW, onNewMessage);
    socket.off(SERVER_EVENTS.MESSAGE_ACK, onMessageAck);
    socket.off(SERVER_EVENTS.PRESENCE_UPDATE, onPresence);
    socket.off(SERVER_EVENTS.MESSAGE_STATUS, onMessageStatus);
    socket.off(SERVER_EVENTS.INVITE_NOTIFICATION, onInviteNotification);
    socket.off("connect_error", onConnectError);
  };
}
