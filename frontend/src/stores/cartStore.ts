import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CartItem, CartStore } from "@/types/cart.types";

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          // Generate unique ID for cart item
          const id = `${item.menuItemId}-${Date.now()}-${Math.random()}`;
          const newItem: CartItem = { ...item, id };

          return { items: [...state.items, newItem] };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateQuantity: (id, quantity) => {
        if (quantity < 1) {
          get().removeItem(id);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? {
                  ...item,
                  quantity,
                  totalPrice:
                    (item.basePrice +
                      item.customizations.reduce((sum, c) => sum + c.additionalPrice, 0)) *
                    quantity,
                }
              : item,
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + item.totalPrice, 0);
      },
    }),
    {
      name: "food-cart-storage",
    },
  ),
);
