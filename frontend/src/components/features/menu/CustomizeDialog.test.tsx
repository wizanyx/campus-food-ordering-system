import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import CustomizeDialog from "@/components/features/menu/CustomizeDialog";
import { useCartStore } from "@/stores/cartStore";
import { cheesePizza } from "@/test/fixtures";
import { axeViolations, renderWithProviders } from "@/test/utils";

describe("CustomizeDialog", () => {
  it("blocks adding until required choices are made and focuses the problem", async () => {
    const onClose = vi.fn();
    const { user } = renderWithProviders(<CustomizeDialog item={cheesePizza} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: /add to cart/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Choose a crust.");
    expect(screen.getByRole("radio", { name: "Classic" })).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    expect(useCartStore.getState().items).toEqual([]);
  });

  it("updates the price live and adds the configured item to the cart", async () => {
    const onClose = vi.fn();
    const { user } = renderWithProviders(<CustomizeDialog item={cheesePizza} onClose={onClose} />);

    await user.click(screen.getByRole("radio", { name: "Gluten-free" }));
    await user.click(screen.getByRole("checkbox", { name: "Pepperoni" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));

    // (8.50 + 2.00 + 1.25) × 2
    const add = screen.getByRole("button", { name: /add to cart · \$23\.50/i });
    await user.click(add);

    expect(onClose).toHaveBeenCalled();
    const [line] = useCartStore.getState().items;
    expect(line.quantity).toBe(2);
    expect(line.customizations.map((c) => c.optionName)).toEqual(["Gluten-free", "Pepperoni"]);
  });

  it("disables extra options once a group's limit is reached", async () => {
    const { user } = renderWithProviders(<CustomizeDialog item={cheesePizza} onClose={vi.fn()} />);

    await user.click(screen.getByRole("checkbox", { name: "Pepperoni" }));
    await user.click(screen.getByRole("checkbox", { name: "Mushrooms" }));

    expect(screen.getByRole("checkbox", { name: "Olives" })).toBeDisabled();
  });

  it("has no detectable accessibility violations", async () => {
    renderWithProviders(<CustomizeDialog item={cheesePizza} onClose={vi.fn()} />);
    expect(await axeViolations(screen.getByRole("dialog"))).toEqual([]);
  });
});
