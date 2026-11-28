import { useEffect, useState } from "react";
import { View, Text, Pressable, TouchableOpacity } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { DropDownOptionType, useDropDown } from "@/store/dropDown-store";
import Icon from "@expo/vector-icons/MaterialIcons";

const DURATION = 250;

enum Verient {
  Destructive = "destructive",
  normal = "normal",
}

export default function DropDown() {
  const isVisible = useDropDown((s) => s.isVisible);
  const dropDownOptions = useDropDown((s) => s.options);
  const hideDropDown = useDropDown((s) => s.hideDropDown);
  // close animation khatam hone tak component mounted rahega
  const [mounted, setMounted] = useState(isVisible);
  const progress = useSharedValue(0); // 0 = band, 1 = khula

  useEffect(() => {
    if (isVisible) {
      setMounted(true);
      progress.value = withTiming(1, {
        duration: DURATION,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      progress.value = withTiming(0, {
        duration: DURATION,
        easing: Easing.in(Easing.cubic),
      });
      const t = setTimeout(() => setMounted(false), DURATION);
      return () => clearTimeout(t);
    }
    return () => hideDropDown();
  }, [isVisible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const panelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [-20, 0]) },
      { scale: interpolate(progress.value, [0, 1], [0.95, 1]) },
    ],
  }));

  if (!mounted) return null;

  return (
    <View className="absolute inset-0 z-50">
      {/* Backdrop: bahar tap karne par band */}
      <Animated.View
        className="absolute inset-0 bg-black/50"
        style={backdropStyle}
      >
        <Pressable className="absolute inset-0" onPress={hideDropDown} />
      </Animated.View>

      {/* Panel */}
      <Animated.View
        className="absolute right-[15px] mt-[100px] w-[150px] min-w-[200px] gap-[5px] rounded-xl bg-[#2c2c2c] px-2 py-2.5 shadow-lg shadow-black/20 elevation-8"
        style={panelStyle}
      >
        {dropDownOptions.map((option) => (
          <DropDownSection
            key={option.id}
            option={option}
            onClose={hideDropDown}
            iconName={option.iconName}
          />
        ))}
      </Animated.View>
    </View>
  );
}

function DropDownSection({
  option,
  onClose,
  iconName,
}: {
  onClose: () => void;
  option: DropDownOptionType;
  iconName?: keyof typeof Icon.glyphMap;
}) {
  return (
    <TouchableOpacity
      className="rounded-lg px-2 py-3 bg-neutral-700 flex flex-row items-center gap-x-2"
      onPress={() => {
        onClose();
        if (option.onPress) {
          option.onPress();
        }
      }}
    >
      {iconName && <Icon name={iconName} size={18} color={"#a3a3a3"}/>}
      <Text
        className={`text-base font-bold ${option.destructive ? "text-red-600" : "text-neutral-200"}`}
      >
        {option.label}
      </Text>
    </TouchableOpacity>
  );
}
