import { create } from "zustand";

export type Status = "connecting" | "connected" | "disconnected";

export const useSocketStore = create<{
  status: Status;
  connected: boolean;
  setStatus: (status: Status) => void;
}>((set) => ({
  status: "disconnected",
  connected: false,
  setStatus: (status) => {
    set({
      status,
      connected: status === "connected",
    });
  },
}));
