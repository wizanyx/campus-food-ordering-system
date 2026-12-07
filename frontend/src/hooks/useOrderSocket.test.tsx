import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { handleOrderEvent, useOrderSocket } from "@/hooks/useOrderSocket";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/authStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useToastStore } from "@/stores/toastStore";
import { makeOrder, makeUser } from "@/test/fixtures";
import { createTestQueryClient } from "@/test/utils";

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number }) => void) | null = null;
  closed = false;
  url: string;
  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }
  close() {
    this.closed = true;
  }
  // helpers for tests
  open() {
    this.onopen?.();
  }
  push(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) });
  }
  drop(code = 1006) {
    this.onclose?.({ code });
  }
}

describe("handleOrderEvent", () => {
  beforeEach(() => useToastStore.setState({ toasts: [] }));

  it("updates the cached order and tells the student when it is ready", () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(queryKeys.orders.detail(7), makeOrder({ status: "preparing" }));

    handleOrderEvent(
      queryClient,
      { type: "order.updated", order: makeOrder({ status: "ready" }) },
      "student",
    );

    expect(queryClient.getQueryData(queryKeys.orders.detail(7))).toMatchObject({ status: "ready" });
    expect(useToastStore.getState().toasts[0].title).toBe("Order #7 is ready!");
  });

  it("tells staff about new orders", () => {
    handleOrderEvent(
      createTestQueryClient(),
      { type: "order.created", order: makeOrder() },
      "worker",
    );
    expect(useToastStore.getState().toasts[0].title).toBe("New order #7");
  });
});

describe("useOrderSocket", () => {
  let queryClient: ReturnType<typeof createTestQueryClient>;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  beforeEach(() => {
    vi.useFakeTimers();
    MockWebSocket.instances = [];
    vi.stubGlobal("WebSocket", MockWebSocket);
    queryClient = createTestQueryClient();
    useAuthStore.setState({ token: "jwt-123", user: makeUser(), sessionExpired: false });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("connects with the token and feeds events into the query cache", () => {
    renderHook(() => useOrderSocket(), { wrapper });
    const socket = MockWebSocket.instances[0];
    expect(socket.url).toContain("/ws/orders?token=jwt-123");

    act(() => socket.open());
    expect(useConnectionStore.getState().status).toBe("open");

    act(() => socket.push({ type: "order.updated", order: makeOrder({ status: "preparing" }) }));
    expect(queryClient.getQueryData(queryKeys.orders.detail(7))).toMatchObject({
      status: "preparing",
    });
  });

  it("reconnects with backoff after the connection drops", () => {
    renderHook(() => useOrderSocket(), { wrapper });
    act(() => MockWebSocket.instances[0].drop());
    expect(useConnectionStore.getState().status).toBe("reconnecting");

    act(() => vi.advanceTimersByTime(1000));
    expect(MockWebSocket.instances).toHaveLength(2);
  });

  it("signs out instead of retrying when the token is rejected", () => {
    renderHook(() => useOrderSocket(), { wrapper });
    act(() => MockWebSocket.instances[0].drop(4401));
    act(() => vi.advanceTimersByTime(30_000));

    expect(MockWebSocket.instances).toHaveLength(1);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().sessionExpired).toBe(true);
  });

  it("closes the socket on unmount", () => {
    const { unmount } = renderHook(() => useOrderSocket(), { wrapper });
    unmount();
    expect(MockWebSocket.instances[0].closed).toBe(true);
  });
});
