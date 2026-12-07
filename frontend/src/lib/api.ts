import axios from "axios";

import { useAuthStore } from "@/stores/authStore";

// By default requests go to the same origin and are proxied to FastAPI (Vite dev server
// in development, nginx in the Docker stack). Set VITE_API_URL to call another host.
const API_URL = import.meta.env.VITE_API_URL ?? "";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // An expired or revoked token: drop the session; route guards send the user to /login
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const { token, logout } = useAuthStore.getState();
      if (token && error.config?.headers?.Authorization) logout({ expired: true });
    }
    return Promise.reject(error);
  },
);

/** WebSocket URL for live order updates, derived from VITE_WS_URL or the current page. */
export function orderSocketUrl(token: string): string {
  const configured = import.meta.env.VITE_WS_URL as string | undefined;
  const base = configured
    ? configured.replace(/^http/, "ws")
    : `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}`;
  return `${base}/ws/orders?token=${encodeURIComponent(token)}`;
}
