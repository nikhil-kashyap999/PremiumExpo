import SettingsScreenHeader from "@/components/settingsScreenHeader";
import { useThemeStore } from "@/store/theme-store";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacySettings() {
  const isDark = useThemeStore((s) => s.mode) === "dark";
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      <SettingsScreenHeader
        title="Privacy & Security"
        subtitle="A few things to keep in mind"
      />
      <ScrollView
        className="flex-1 mt-5"
        contentContainerClassName="px-5 pb-8 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-2xl p-4 dark:bg-neutral-900 bg-neutral-200">
          <View className="mb-3 flex-row items-center">
            <Ionicons name="warning-outline" size={21} color="#d97706" />
            <Text className="ml-2 text-base font-bold text-neutral-900 dark:text-white">
              Project in development
            </Text>
          </View>
          <Text className="text-sm leading-6 text-neutral-700 dark:text-neutral-300">
            This is an independent hobby project and is still in development.
            Please don’t share personal, private, financial, or otherwise
            sensitive information in the app.
          </Text>
        </View>

        <Text className="mb-3 mt-4 text-lg font-bold text-neutral-900 dark:text-white">
          Stay safe
        </Text>
        <View className="rounded-2xl p-4 bg-neutral-200 dark:bg-neutral-900">
          <PrivacyTip text="Don’t enter passwords, payment details, government IDs, or private contact information." />
          <View className="my-3 h-px bg-neutral-200 dark:bg-neutral-800" />
          <PrivacyTip text="Only share information you’re comfortable using in a project that is still being built." />
          <View className="my-3 h-px bg-neutral-200 dark:bg-neutral-800" />
          <PrivacyTip text="If you need help, describe the issue without including sensitive personal details." />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PrivacyTip({ text }: { text: string }) {
  return (
    <View className="flex-row items-start">
      <Ionicons
        name="shield-checkmark-outline"
        size={18}
        color="#737373"
        style={{ marginTop: 2 }}
      />
      <Text className="ml-3 flex-1 text-sm leading-5 text-neutral-700 dark:text-neutral-300">
        {text}
      </Text>
    </View>
  );
}
