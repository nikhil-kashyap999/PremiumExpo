import { useAuthStore } from "@/store/auth-store";
import { useSocketStore } from "@/store/socketStore";
import React, { useEffect } from "react";
import { registerSocketListeners } from "./registersListeners";
import { socket } from "./socket";

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      useSocketStore.getState().setStatus("disconnected");
      socket.disconnect();
      return;
    }

    useSocketStore.getState().setStatus("connecting");
    const cleanup = registerSocketListeners(socket);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      cleanup();
      socket.disconnect();
      useSocketStore.getState().setStatus("disconnected");
    };
  }, [isAuthenticated]);

  return <>{children}</>;
}
