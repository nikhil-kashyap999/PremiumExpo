import {
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import Header from "@/components/header";
import ContactCard from "@/components/contact-card";
import CustomStatusBar from "@/components/status-bar";
import { filterContacts } from "@/services/contactService";
import { SafeAreaView } from "react-native-safe-area-context";
import useFetchContacts, { ContactType } from "@/hooks/useFetchContacts";
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
} from "react-native-reanimated";
import Feather from "@expo/vector-icons/Feather";
import { useToast } from "@/store/toast-store";
import MCI from "@expo/vector-icons/MaterialCommunityIcons";
import { getConversationId } from "@/utils/chat-store.utils";
import { useAuthStore } from "@/store/auth-store";
import { ChatRoomStore } from "@/store/chat-store";

export default function ChatsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const userid: string | undefined = useAuthStore((s) => s.user?.id);
  const { loadingContacts, fetchContacts, contacts } = useFetchContacts();
  const deleteAllMessagesFromStorage = ChatRoomStore(
    (s) => s.deleteAllMessagesFromStorage,
  );
  const clickable = useRef<boolean>(true);
  const filteredContacts = filterContacts(searchQuery, contacts);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasContacts = (contacts?.length ?? 0) > 0;

  const onContactClick = (id: string) => {
    if (!clickable.current) return;
    clickable.current = false;
    router.push({ pathname: "/chatScreen", params: { id } });
    timer.current = setTimeout(() => {
      clickable.current = true;
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchContacts();
    setRefreshing(false);
  };
  const handleClearMessages = (participantid: string) => {
    if (!userid || !participantid) return;
    const conid = getConversationId(userid, participantid);
    deleteAllMessagesFromStorage(conid);
  };

  const getMenuOptions = (contact: ContactType) => [
    {
      label: "Clear chat",
      onPress: () => handleClearMessages(contact._id),
    },
    {
      label: "Remove",
      destructive: true,
      onPress: () => useToast.getState().createToast("In development"),
    },
  ];

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <SafeAreaView className="flex-1">
      <CustomStatusBar />
      <Header title="Chats" />
      <Animated.View
        entering={FadeInDown.duration(400)}
        className="py-2 px-2 flex-row gap-x-2 items-center"
      >
        <View className="rounded-xl flex-1 py-1 px-4 shadow-neutral-300 shadow-lg z-10 dark:border dark:border-neutral-800 dark:bg-neutral-900 bg-neutral-300 flex-row items-center">
          <Feather name="search" size={25} color="gray" />
          <TextInput
            className="dark:color-white color-black ml-2 flex-1"
            placeholder="Search contacts..."
            placeholderTextColor="#A3A3A3"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </Animated.View>
      <View className="w-full px-4 text-xs flex flex-row justify-between">
        <Text className="text-neutral-800 dark:text-neutral-500 font-semibold">
          Recent messages
        </Text>
        <Text className="text-neutral-800 dark:text-neutral-500">
          {contacts.length} contacts
        </Text>
      </View>
      <TouchableOpacity
        className="w-12 h-12 dark:bg-neutral-800 bg-neutral-300 rounded-full items-center justify-center absolute bottom-10 right-5 z-50"
        onPress={fetchContacts}
      >
        <Feather name="refresh-cw" size={24} color="black" />
      </TouchableOpacity>
      {hasContacts ? (
        <FlatList
          data={filteredContacts}
          showsVerticalScrollIndicator={false}
          keyExtractor={(contact: ContactType) => contact && contact._id}
          contentContainerStyle={{ paddingHorizontal: 10 }}
          renderItem={({
            item,
            index,
          }: {
            item: ContactType;
            index: number;
          }) => (
            <Animated.View
              key={item._id}
              entering={FadeInRight.delay(index * 100).springify()}
            >
              <ContactCard
                key={item._id}
                username={item.username}
                avatarURL={item.avatarUrl}
                isActive={item.isActive}
                unreadCount={item.unreadCount}
                onPress={() => onContactClick(item._id)}
                customStyle="bg-neutral-300 dark:bg-neutral-800"
                menuOptions={getMenuOptions(item)}
              />
            </Animated.View>
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#fff"
            />
          }
          className="mt-3"
        />
      ) : (
        !loadingContacts && <IfContactEmpty />
      )}
      {loadingContacts && <ContactLoadingAnimation />}
    </SafeAreaView>
  );
}

function ContactLoadingAnimation() {
  return (
    <>
      <View className="w-full h-full items-center mt-2">
        <Text className="text-center font-semibold text-neutral-400 italic">
          Loading Contacts...
        </Text>
      </View>
    </>
  );
}

function IfContactEmpty() {
  return (
    <View className="flex-1 justify-center">
      <Animated.View
        entering={FadeInUp.delay(200).duration(400)}
        className="flex 1 justify-center items-center"
      >
        <MCI name="contacts" size={60} color="gray" />

        <Text className="mt-4 font-semibold color-[#6B7280] text-center px-3">
          It seems you are new on the app, explore and search new users and add
          them to your contacts
        </Text>
        <Text className="mt-2 color-[#9CA3AF] text-center">
          Go to explore section to add new contact.
        </Text>
      </Animated.View>
    </View>
  );
}
