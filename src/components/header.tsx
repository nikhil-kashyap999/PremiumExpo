import { useSocketStore } from "@/store/socketStore";
import { Text, View } from "react-native";

type PropType = {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightComponent?: any;
};

export default function Header({
  title = "title",
  showBackButton = false,
  onBackPress,
  rightComponent,
}: PropType) {
  const status = useSocketStore((s) => s.status);
  const statusText =
    status === "connecting"
      ? "Connecting..."
      : status === "disconnected"
        ? "Disconnected"
        : "";

  const statusColor =
    status === "connecting"
      ? "text-amber-500 dark:text-neutral-200"
      : status === "disconnected"
        ? "text-red-500"
        : "";

  return (
    <View className="flex flex-row justify-between items-center py-3 px-3">
      <View>
        <Text className="text-3xl text-sky-400 font-extrabold tracking-wide">
          {title}
        </Text>
        <Text className={`text-xs ${statusColor}`}>{statusText}</Text>
      </View>
    </View>
  );
}
