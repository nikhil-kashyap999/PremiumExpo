import { applyTheme } from "@/services/theme-mode";
import { useThemeStore } from "@/store/theme-store";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { Colors } from "@/constants/theme";

export default function useThemeHook() {
  const mode = useThemeStore(s => s.mode);
  useEffect(() => { applyTheme(mode) }, [mode]);
}

export function useTheme() {
  const mode = useThemeStore(s => s.mode);
  const systemColorScheme = useColorScheme();
  return Colors[mode === "system" ? systemColorScheme ?? "light" : mode];
}
