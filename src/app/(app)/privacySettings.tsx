import SettingsScreenHeader from "@/components/settingsScreenHeader";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacySettings() {
  return (
    <SafeAreaView className="flex-1 dark:bg-black">
      <SettingsScreenHeader
        title="Privacy & Security"
        subtitle="Manage privacy and security related settings"
      />
      <View>
        <Text>Privacy and Security Settings</Text>
      </View>
    </SafeAreaView>
  );
}
