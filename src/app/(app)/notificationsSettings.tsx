import SettingsScreenHeader from "@/components/settingsScreenHeader";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsSettings() {
  return (
    <SafeAreaView className="flex-1 dark:bg-black">
      <SettingsScreenHeader
        title="Notification settings"
        subtitle="Manage all notitifications related settings"
      />
      <View>
        <Text>Notification Settings</Text>
      </View>
    </SafeAreaView>
  );
}
