import { create } from "zustand";
import Icon from "@expo/vector-icons/MaterialIcons";


export type DropDownOptionType = {
  id: string;
  label: string;
  onPress?: () => void;
  destructive?: boolean;
  iconName?: keyof typeof Icon.glyphMap;
};

type Prop = {
  isVisible: boolean;
  hideDropDown: () => void;
  options: DropDownOptionType[];
  showDropDown: (options: DropDownOptionType[]) => void;
};

export const useDropDown = create<Prop>((set) => ({
  isVisible: false,
  options: [],
  showDropDown: (options) => set({ options, isVisible: true }),
  hideDropDown: () => set({ isVisible: false }),
}));
