import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "@/store/theme-store";
import { View, Text, TouchableOpacity } from "react-native";

type DefaultProps = {
  title: string;
  subtitle: string;
};

export default function settingsScreenHeader({
  title,
  subtitle,
}: DefaultProps) {
  const router = useRouter();
  const mode = useThemeStore((s) => s.mode);
  return (
    <>
      <View className="w-screen py-1 flex-row items-center">
        <TouchableOpacity
          className="h-14 w-14 px-3 flex justify-center items-center"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={mode==="dark"?"white":"black"} />
        </TouchableOpacity>

        <View>
          <Text className="font-bold dark:text-neutral-200 text-lg">
            {title}
          </Text>
          <Text className="font-bold dark:text-neutral-500 text-neutral-600 text-sm">
            {subtitle}
          </Text>
        </View>
      </View>
    </>
  );
}
