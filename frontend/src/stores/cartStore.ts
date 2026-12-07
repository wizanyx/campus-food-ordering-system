import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CartItem, CartStore } from "@/types/cart.types";

function sameSelection(a: Omit<CartItem, "id">, b: CartItem): boolean {
  const ids = (item: Pick<CartItem, "customizations">) =>
    item.customizations
      .map((c) => c.optionId)
      .sort((x, y) => x - y)
      .join(",");
  return (
    a.menuItemId === b.menuItemId &&
    ids(a) === ids(b) &&
    (a.specialInstructions ?? "") === (b.specialInstructions ?? "")
  );
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          // Merge identical lines instead of listing the same thing twice
          const existing = state.items.find((line) => sameSelection(item, line));
          if (existing) {
            return {
              items: state.items.map((line) =>
                line.id === existing.id
                  ? { ...line, quantity: line.quantity + item.quantity }
                  : line,
              ),
            };
          }
          const id = `${item.menuItemId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          return { items: [...state.items, { ...item, id }] };
        });
      },

      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
      },

      updateQuantity: (id, quantity) => {
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "food-cart-storage",
      version: 2,
      // Carts saved by the earlier mock-data UI have an incompatible shape
      migrate: () => ({ items: [] }),
    },
  ),
);
