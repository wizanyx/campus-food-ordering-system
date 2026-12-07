import { beforeEach, describe, expect, it } from "vitest";

import { useCartStore } from "@/stores/cartStore";

const sticks = {
  menuItemId: 2,
  name: "Mozzarella Sticks",
  basePrice: 5.25,
  quantity: 1,
  customizations: [],
};

describe("cart store", () => {
  beforeEach(() => useCartStore.setState({ items: [] }));

  it("merges identical items into one line", () => {
    const { addItem } = useCartStore.getState();
    addItem(sticks);
    addItem({ ...sticks, quantity: 2 });
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it("keeps differently customized items separate", () => {
    const { addItem } = useCartStore.getState();
    addItem(sticks);
    addItem({ ...sticks, specialInstructions: "extra marinara" });
    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it("removes a line when its quantity drops below one", () => {
    useCartStore.getState().addItem(sticks);
    const [line] = useCartStore.getState().items;
    useCartStore.getState().updateQuantity(line.id, 0);
    expect(useCartStore.getState().items).toEqual([]);
  });
});
