import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SettingsScreenHeader from "@/components/settingsScreenHeader";

export default function ChatSettings() {
  return (
    <SafeAreaView className="flex-1 dark:bg-black">
      <SettingsScreenHeader
        title="ChatSettings"
        subtitle="Manage your all chat related settings"
      />
      <View className="px-3">
        <Text className="text-xl font-bold mt-4 mx-1 py-2 dark:text-neutral-200">
          Chat Background
        </Text>
        <View className="w-full h-96 rounded-2xl bg-neutral-200 dark:bg-neutral-800"></View>
      </View>
    </SafeAreaView>
  );
}
