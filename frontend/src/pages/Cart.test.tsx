import { act, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import Cart from "@/pages/Cart";
import { useCartStore } from "@/stores/cartStore";
import { makeOrder, makeUser } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { renderWithProviders } from "@/test/utils";
import type { OrderCreatePayload } from "@/types/api";

const pizzaLine = {
  menuItemId: 1,
  name: "Cheese Pizza",
  basePrice: 8.5,
  quantity: 2,
  customizations: [
    { groupId: 10, groupName: "Crust", optionId: 101, optionName: "Gluten-free", priceModifier: 2 },
  ],
};

function fillCart() {
  act(() => useCartStore.getState().addItem(pizzaLine));
}

describe("Cart page", () => {
  it("shows an empty state with a link back to the menu", () => {
    renderWithProviders(<Cart />, { user: makeUser() });
    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse the menu" })).toHaveAttribute("href", "/menu");
  });

  it("places the order, clears the cart and opens the order page", async () => {
    let received: OrderCreatePayload | undefined;
    server.use(
      http.post(`${API}/orders`, async ({ request }) => {
        received = (await request.json()) as OrderCreatePayload;
        return HttpResponse.json(makeOrder({ id: 42 }), { status: 201 });
      }),
    );
    const { user } = renderWithProviders(<Cart />, { user: makeUser() });
    fillCart();

    await user.click(await screen.findByRole("radio", { name: "Cash" }));
    await user.type(screen.getByLabelText(/notes for the kitchen/i), "Extra napkins");
    await user.click(screen.getByRole("button", { name: /place order · \$21\.00/i }));

    expect(await screen.findByTestId("location")).toHaveTextContent("/orders/42");
    expect(received).toEqual({
      payment_method: "cash",
      special_instructions: "Extra napkins",
      items: [
        {
          menu_item_id: 1,
          quantity: 2,
          special_instructions: null,
          customizations: [{ customization_option_id: 101, quantity: 1 }],
        },
      ],
    });
    expect(useCartStore.getState().items).toEqual([]);
  });

  it("pays card orders through checkout (demo mode) before showing the order", async () => {
    let checkedOut = false;
    server.use(
      http.post(`${API}/orders`, () =>
        HttpResponse.json(makeOrder({ id: 5, payment_method: "card" }), { status: 201 }),
      ),
      http.post(`${API}/payments/5/checkout`, () => {
        checkedOut = true;
        return HttpResponse.json({
          checkout_url: null,
          order: makeOrder({ id: 5, payment_method: "card", payment_status: "paid" }),
        });
      }),
    );
    const { user } = renderWithProviders(<Cart />, { user: makeUser() });
    fillCart();

    await user.click(await screen.findByRole("radio", { name: "Credit / debit card" }));
    expect(await screen.findByText(/demo mode/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /pay and place order/i }));

    expect(await screen.findByTestId("location")).toHaveTextContent("/orders/5");
    expect(checkedOut).toBe(true);
  });

  it("keeps the cart and explains the problem when the order fails", async () => {
    server.use(
      http.post(`${API}/orders`, () =>
        HttpResponse.json({ detail: "Menu item 'Cheese Pizza' is not available" }, { status: 400 }),
      ),
    );
    const { user } = renderWithProviders(<Cart />, { user: makeUser() });
    fillCart();

    await user.click(await screen.findByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("is not available");
    expect(useCartStore.getState().items).toHaveLength(1);
  });
});
