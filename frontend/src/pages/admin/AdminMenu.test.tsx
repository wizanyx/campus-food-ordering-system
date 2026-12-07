import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import AdminMenu from "@/pages/admin/AdminMenu";
import { mozzarellaSticks, makeUser, menuItems } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { axeViolations, renderWithProviders } from "@/test/utils";
import type { MenuItemPayload } from "@/types/api";

const admin = makeUser({ id: 9, role: "admin" });

describe("Admin menu management", () => {
  it("lists every item in an accessible table", async () => {
    const { container } = renderWithProviders(<AdminMenu />, { user: admin });
    const table = await screen.findByRole("table");
    expect(within(table).getByRole("rowheader", { name: /Cheese Pizza/ })).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(menuItems.length + 1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("validates and creates a new menu item", async () => {
    let created: MenuItemPayload | undefined;
    server.use(
      http.post(`${API}/items`, async ({ request }) => {
        created = (await request.json()) as MenuItemPayload;
        return HttpResponse.json({ ...mozzarellaSticks, id: 3, ...created }, { status: 201 });
      }),
    );
    const { user } = renderWithProviders(<AdminMenu />, { user: admin });

    await user.click(await screen.findByRole("button", { name: "Add item" }));
    const dialog = screen.getByRole("dialog", { name: "Add menu item" });

    await user.click(within(dialog).getByRole("button", { name: "Add item" }));
    expect(within(dialog).getByLabelText("Name")).toHaveAccessibleDescription("Enter a name.");

    await user.type(within(dialog).getByLabelText("Name"), "Garlic Knots");
    await user.type(within(dialog).getByLabelText("Price ($)"), "3.25");
    await user.selectOptions(within(dialog).getByLabelText("Category"), "2");
    await user.click(within(dialog).getByRole("button", { name: "Add item" }));

    expect(await screen.findByText("Added Garlic Knots")).toBeInTheDocument();
    expect(created).toEqual({
      name: "Garlic Knots",
      description: null,
      base_price: "3.25",
      category_id: 2,
      is_available: true,
    });
  });

  it("explains why an item with orders can't be deleted", async () => {
    server.use(
      http.delete(`${API}/items/1`, () =>
        HttpResponse.json(
          { detail: "This item appears in past orders. Mark it unavailable instead." },
          { status: 409 },
        ),
      ),
    );
    window.confirm = () => true;
    const { user } = renderWithProviders(<AdminMenu />, { user: admin });

    await user.click(await screen.findByRole("button", { name: "Delete Cheese Pizza" }));

    expect(await screen.findByText(/mark it unavailable instead/i)).toBeInTheDocument();
  });
});
