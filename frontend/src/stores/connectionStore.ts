import { create } from "zustand";

export type ConnectionStatus = "idle" | "connecting" | "open" | "reconnecting";

interface ConnectionState {
  status: ConnectionStatus;
  setStatus: (status: ConnectionStatus) => void;
}

/** Live-update socket status, shown in the header so users know updates are real-time. */
export const useConnectionStore = create<ConnectionState>()((set) => ({
  status: "idle",
  setStatus: (status) => set({ status }),
}));
