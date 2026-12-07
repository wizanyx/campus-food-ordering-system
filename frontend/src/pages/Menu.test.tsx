import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import Menu from "@/pages/Menu";
import { useCartStore } from "@/stores/cartStore";
import { makeUser, menuItems } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { axeViolations, renderWithProviders } from "@/test/utils";

const student = makeUser();

describe("Menu page", () => {
  it("shows a loading state, then items grouped by category", async () => {
    renderWithProviders(<Menu />, { user: student });

    expect(screen.getByRole("status", { name: "Loading menu" })).toBeInTheDocument();

    const pizza = await screen.findByRole("region", { name: "Pizza" });
    expect(within(pizza).getByRole("heading", { name: "Cheese Pizza" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Wings & Sides" })).toBeInTheDocument();
  });

  it("filters by category with toggle buttons", async () => {
    const { user } = renderWithProviders(<Menu />, { user: student });
    await screen.findByRole("heading", { name: "Cheese Pizza" });

    const pizzaFilter = screen.getByRole("button", { name: "Pizza" });
    await user.click(pizzaFilter);

    expect(pizzaFilter).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("heading", { name: "Mozzarella Sticks" })).not.toBeInTheDocument();
  });

  it("shows an empty state when the search matches nothing", async () => {
    const { user } = renderWithProviders(<Menu />, { user: student });
    await screen.findByRole("heading", { name: "Cheese Pizza" });

    await user.type(screen.getByRole("searchbox", { name: "Search the menu" }), "sushi");

    expect(screen.getByRole("heading", { name: "No items found" })).toBeInTheDocument();
  });

  it("adds items without options straight to the cart", async () => {
    const { user } = renderWithProviders(<Menu />, { user: student });
    await user.click(await screen.findByRole("button", { name: "Add Mozzarella Sticks to cart" }));
    expect(useCartStore.getState().items[0].name).toBe("Mozzarella Sticks");
    expect(await screen.findByText("Added Mozzarella Sticks to your cart")).toBeInTheDocument();
  });

  it("shows an error with a working retry button", async () => {
    let fail = true;
    server.use(
      http.get(`${API}/items`, () =>
        fail
          ? HttpResponse.json({ detail: "boom" }, { status: 500 })
          : HttpResponse.json(menuItems),
      ),
    );
    const { user } = renderWithProviders(<Menu />, { user: student });

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load the menu");
    fail = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Cheese Pizza" })).toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Menu />, { user: student });
    await screen.findByRole("heading", { name: "Cheese Pizza" });
    expect(await axeViolations(container)).toEqual([]);
  });
});
