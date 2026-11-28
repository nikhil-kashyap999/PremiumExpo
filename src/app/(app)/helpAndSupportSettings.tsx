import { View, Text } from "react-native";
import React from "react";
import SettingsScreenHeader from "@/components/settingsScreenHeader";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HelpAndSupportSettings() {
  return (
    <SafeAreaView className="flex-1 dark:bg-black">
      <SettingsScreenHeader
        title="Help & Support"
        subtitle="Contact us for help and support"
      />
      <View>
        <Text>helpAndSupportSettings</Text>
      </View>
    </SafeAreaView>
  );
}
