import { View, Text } from "react-native";
import SectionItem from "./section-item";
import { useRouter } from "expo-router";

export default function SettingSection({ heading }: { heading?: string }) {
  const router = useRouter();
  return (
    <View>
      {heading && (
        <Text className={`text-lg font-bold mb-4 text-black dark:text-white`}>
          {heading}
        </Text>
      )}

      <View
        className={`rounded-2xl mb-4 overflow-hidden bg-neutral-200 dark:bg-neutral-800`}
      >
        <SectionItem
          title="Notifications"
          icon={"notifications"}
          subtitle="Notifications related settings"
          onPress={()=>router.push("/(app)/notificationsSettings")}
        />
        <SectionItem
          title="Privacy & Security"
          icon={"security"}
          subtitle="Manage your Privacy and Security settings"
          onPress={()=>router.push("/(app)/privacySettings")}

        />
        <SectionItem
          title="Chat Setting"
          icon={"settings"}
          subtitle="Change chat related settings"
          onPress={()=>router.push("/(app)/chatSettings")}
        />
        <SectionItem
          isLast
          icon={"help"}
          title="Help & Support"
          subtitle="Contact and help settings"
          onPress={()=>router.push("/(app)/helpAndSupportSettings")}
        />
      </View>
    </View>
  );
}
