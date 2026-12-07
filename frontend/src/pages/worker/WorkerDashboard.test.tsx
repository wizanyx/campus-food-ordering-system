import { screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import WorkerDashboard from "@/pages/worker/WorkerDashboard";
import { makeOrder, makeUser } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { axeViolations, renderWithProviders } from "@/test/utils";

const worker = makeUser({ id: 3, role: "worker", full_name: "Wren Worker" });

function serveBoard(orders = [makeOrder({ id: 1 }), makeOrder({ id: 2, status: "preparing" })]) {
  server.use(http.get(`${API}/orders`, () => HttpResponse.json(orders)));
}

describe("Worker order board", () => {
  it("sorts orders into columns", async () => {
    serveBoard();
    renderWithProviders(<WorkerDashboard />, { user: worker });

    const newColumn = await screen.findByRole("region", { name: /^New/ });
    expect(within(newColumn).getByRole("article", { name: "Order #1" })).toBeInTheDocument();
    const preparing = screen.getByRole("region", { name: /^Preparing/ });
    expect(within(preparing).getByRole("article", { name: "Order #2" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /^Ready/ })).toHaveTextContent("Nothing waiting.");
  });

  it("moves an order optimistically when it is marked ready", async () => {
    serveBoard();
    server.use(
      http.patch(`${API}/orders/2/status`, async () => {
        await delay(50);
        return HttpResponse.json(makeOrder({ id: 2, status: "ready" }));
      }),
    );
    const { user } = renderWithProviders(<WorkerDashboard />, { user: worker });

    await user.click(await screen.findByRole("button", { name: "Mark ready: order #2" }));

    const ready = screen.getByRole("region", { name: /^Ready/ });
    expect(within(ready).getByRole("article", { name: "Order #2" })).toBeInTheDocument();
  });

  it("rolls back and explains when the update fails", async () => {
    serveBoard();
    server.use(
      http.patch(`${API}/orders/1/status`, () =>
        HttpResponse.json({ detail: "Cannot change order" }, { status: 409 }),
      ),
    );
    const { user } = renderWithProviders(<WorkerDashboard />, { user: worker });

    await user.click(await screen.findByRole("button", { name: "Start preparing: order #1" }));

    expect(await screen.findByText("Couldn't update order #1")).toBeInTheDocument();
    const newColumn = screen.getByRole("region", { name: /^New/ });
    expect(within(newColumn).getByRole("article", { name: "Order #1" })).toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    serveBoard();
    const { container } = renderWithProviders(<WorkerDashboard />, { user: worker });
    await screen.findByRole("article", { name: "Order #1" });
    expect(await axeViolations(container)).toEqual([]);
  });
});
