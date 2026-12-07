import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { User } from "@/types/api";

interface AuthState {
  token: string | null;
  user: User | null;
  /** Set when the API rejected the stored token, so the login page can explain why. */
  sessionExpired: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: (options?: { expired?: boolean }) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      sessionExpired: false,
      setSession: (token, user) => set({ token, user, sessionExpired: false }),
      setUser: (user) => set({ user }),
      logout: (options) =>
        set({ token: null, user: null, sessionExpired: options?.expired ?? false }),
    }),
    {
      name: "auth",
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
