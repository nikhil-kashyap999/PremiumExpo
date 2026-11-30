import { useMessageModal } from "@/store/messageModal-store";
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Easing,
  Animated,
  TouchableOpacity,
} from "react-native";
function MessageModal() {
  const {
    isModalVisible: isMessage,
    hideMessageModal,
    message,
  } = useMessageModal();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isMessage) {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);
      setShowContent(true);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.5)),
        }),
      ]).start();
    }
  }, [isMessage]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.5, // shrink down a bit more
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowContent(false); // hide content only after animation ends
      hideMessageModal(); // update global modal state
    });
  };
  if (!showContent) return;
  return (
    <Animated.View
      className="absolute inset-0 z-50 items-center justify-center bg-black/50"
      style={{ opacity: fadeAnim }}
    >
      <Animated.View
        className="z-40 min-h-[180px] w-[85%] max-w-[340px] justify-between rounded-[14px] bg-black/50 px-[15px] pt-[15px] shadow-lg shadow-black/25 elevation-10"
        style={{ transform: [{ scale: scaleAnim }] }}
      >
        <View className="mb-[25px] w-full">
          <View className="mb-4 border-b-[0.5px] border-neutral-600 pb-2.5">
            <Text className="text-center text-[17px] font-bold text-neutral-200">
              Message
            </Text>
          </View>
          <Text className="text-center text-[15px] font-semibold leading-[22px] text-amber-50">
            {message || "message modal example"}
          </Text>
        </View>
        <View className="mb-[5px] border-t-[0.5px] border-neutral-600 py-0.5">
          <TouchableOpacity
            className="w-full self-center rounded-[10px] py-3"
            activeOpacity={0.7}
            onPress={handleClose}
          >
            <Text className="text-center text-base font-semibold text-rose-600">
              Close
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default MessageModal;