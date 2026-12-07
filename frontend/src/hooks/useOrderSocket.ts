import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { storeOrder } from "@/hooks/useOrders";
import { orderSocketUrl } from "@/lib/api";
import { STATUS_LABELS } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/authStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { toast } from "@/stores/toastStore";
import type { Order, OrderEvent, UserRole } from "@/types/api";

const UNAUTHORIZED_CLOSE_CODE = 4401;
const MAX_BACKOFF_MS = 15_000;

/** Apply a server push to the query cache and tell the user about changes that matter. */
export function handleOrderEvent(queryClient: QueryClient, event: OrderEvent, role: UserRole) {
  const previous = queryClient.getQueryData<Order>(queryKeys.orders.detail(event.order.id));
  storeOrder(queryClient, event.order);

  const { order } = event;
  if (role === "student") {
    if (event.type === "order.updated" && previous?.status !== order.status) {
      if (order.status === "ready") {
        toast.success(`Order #${order.id} is ready!`, "Head to the Lowry pickup counter.");
      } else if (order.status !== "pending") {
        toast.info(`Order #${order.id}: ${STATUS_LABELS[order.status]}`);
      }
    }
  } else if (event.type === "order.created") {
    toast.info(`New order #${order.id}`, `${order.customer_name} · ${order.items.length} item(s)`);
  }
}

/**
 * Keep a WebSocket open while signed in and feed order events into TanStack Query.
 * Reconnects with exponential backoff; gives up (and signs out) if the token is rejected.
 */
export function useOrderSocket() {
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const role = useAuthStore((s) => s.user?.role);
  const setStatus = useConnectionStore((s) => s.setStatus);

  useEffect(() => {
    if (!token || !role) {
      setStatus("idle");
      return;
    }

    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let disposed = false;

    const connect = () => {
      setStatus(attempts === 0 ? "connecting" : "reconnecting");
      socket = new WebSocket(orderSocketUrl(token));

      socket.onopen = () => {
        // Anything missed while disconnected is refetched
        if (attempts > 0) void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
        attempts = 0;
        setStatus("open");
      };

      socket.onmessage = (message: MessageEvent<string>) => {
        try {
          handleOrderEvent(queryClient, JSON.parse(message.data) as OrderEvent, role);
        } catch (error) {
          console.error("Ignoring malformed order event", error);
        }
      };

      socket.onclose = (event) => {
        if (disposed) return;
        if (event.code === UNAUTHORIZED_CLOSE_CODE) {
          useAuthStore.getState().logout({ expired: true });
          return;
        }
        attempts += 1;
        setStatus("reconnecting");
        const delay = Math.min(1000 * 2 ** (attempts - 1), MAX_BACKOFF_MS);
        retryTimer = setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      socket?.close();
      setStatus("idle");
    };
  }, [token, role, queryClient, setStatus]);
}
