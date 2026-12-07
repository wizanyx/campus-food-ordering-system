import { act, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { storeOrder } from "@/hooks/useOrders";
import OrderDetail from "@/pages/OrderDetail";
import { makeOrder, makeUser } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { renderWithProviders } from "@/test/utils";

describe("Order detail page", () => {
  it("tracks progress and reflects pushed status changes", async () => {
    server.use(http.get(`${API}/orders/7`, () => HttpResponse.json(makeOrder())));
    const { queryClient } = renderWithProviders(<OrderDetail />, {
      route: "/orders/7",
      path: "/orders/:orderId",
      user: makeUser(),
    });

    expect(await screen.findByRole("heading", { name: "Order #7" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Received");

    // Simulate the WebSocket delivering an update
    act(() =>
      storeOrder(queryClient, makeOrder({ status: "ready", ready_at: "2025-12-01T22:30:00" })),
    );

    expect(await screen.findByText(/your order is ready/i)).toBeInTheDocument();
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Ready for pickup");
    expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
  });

  it("shows an error state for orders that can't be loaded", async () => {
    server.use(
      http.get(`${API}/orders/99`, () =>
        HttpResponse.json({ detail: "Not authorized to view this order" }, { status: 403 }),
      ),
    );
    renderWithProviders(<OrderDetail />, {
      route: "/orders/99",
      path: "/orders/:orderId",
      user: makeUser(),
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Not authorized to view this order");
  });
});
