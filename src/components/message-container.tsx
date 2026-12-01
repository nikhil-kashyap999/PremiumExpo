import { ActivityIndicator, Text, View } from "react-native";
import { useEffect, useRef, useState } from "react";
import { getMessages, saveMessages } from "@/db/queries";
import { Ionicons } from "@expo/vector-icons";
import { useToast } from "@/store/toast-store";
import { useAuthStore } from "@/store/auth-store";
import { ChatRoomStore } from "@/store/chat-store";
import { getConversationId } from "@/utils/chat-store.utils";
import Animated, {
  FadeInLeft,
  FadeInRight,
  SlideInDown,
  SlideOutUp,
} from "react-native-reanimated";
import { FlatList, GestureHandlerRootView } from "react-native-gesture-handler";
import { Status } from "@/types/BareMessageType";
import {
  fetchConversationMessages,
  getLatestSyncedMessageId,
} from "@/services/messageService";

export function MessagesContainer() {
  const userid = useAuthStore((s) => s.user?.id);
  const createToast = useToast((s) => s.createToast);
  const messages = ChatRoomStore((s) => s.messages);
  const participantid = useAuthStore((s) => s.participant?._id);
  const setBulkMessages = ChatRoomStore((s) => s.setBulkMessags);
  const [isSyncing, setIsSyncing] = useState(false);

  const listRef = useRef<FlatList | null>(null);

  const MessageStatus = ({ status }: { status?: Status }) => {
    switch (status) {
      case "Pending":
        return <Ionicons name="time-outline" size={14} color="#9ca3af" />;
      case "Sent":
        return <Ionicons name="checkmark" size={14} color="#9ca3af" />;
      case "Delivered":
        return <Ionicons name="checkmark-done" size={14} color="#9ca3af" />;
      case "Seen":
        return <Ionicons name="checkmark-done" size={14} color="#38bdf8" />;
      default:
        return null;
    }
  };

  useEffect(() => {
    if (!userid || !participantid) return;
    let active = true;
    const conversationId = getConversationId(userid, participantid);
    setIsSyncing(true);
    const loadMessages = async () => {
      try {
        const cached = await getMessages(conversationId);
        if (active) setBulkMessages(cached);
        const latestSyncedMessageId = getLatestSyncedMessageId(cached);
        const remote = await fetchConversationMessages(
          userid,
          conversationId,
          latestSyncedMessageId,
        );
        await saveMessages(remote);
        const refreshed = await getMessages(conversationId);
        if (active) setBulkMessages(refreshed);
      } catch (err: any) {
        if (active)
          createToast(
            err?.response?.data?.message ??
              err?.message ??
              "Failed to load messages",
          );
      } finally {
        if (active) setIsSyncing(false);
      }
    };

    void loadMessages();
    return () => {
      active = false;
    };
  }, [userid, participantid]);

  return (
    <GestureHandlerRootView className="flex-1 relative">
      {isSyncing && (
        <Animated.View
          entering={SlideInDown.duration(260)}
          exiting={SlideOutUp.duration(220)}
          pointerEvents="none"
          className="absolute top-2 self-center z-10 flex-row items-center rounded-full bg-neutral-800 px-4 py-2 shadow-lg"
        >
          <ActivityIndicator size="small" color="#ffffff" />
          <Text className="ml-2 text-xs font-medium text-white">
            Syncing messages
          </Text>
        </Animated.View>
      )}
      <FlatList
        ref={listRef}
        data={messages ?? []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const isMine = item.senderId === userid;
          return (
            <Animated.View
              entering={isMine ? FadeInRight : FadeInLeft}
              className={`w-full mb-4 flex flex-row ${isMine ? "justify-end" : "justify-start"}`}
            >
              <View
                className={`${item.isReceived ? "dark:bg-neutral-900 bg-neutral-300" : "bg-neutral-800"} max-w-72 flex-row items-end rounded-xl px-3 py-2`}
              >
                <Text
                  className={`shrink ${item.isReceived ? "dark:text-white text-black" : "text-white"}`}
                >
                  {item.textMsg}
                </Text>

                {isMine && (
                  <View className="ml-2 mb-0.5">
                    <MessageStatus status={item.status} />
                  </View>
                )}
              </View>
            </Animated.View>
          );
        }}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        className="w-full px-4"
      />
    </GestureHandlerRootView>
  );
}
