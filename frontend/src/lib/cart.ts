import type { CartItem } from "@/types/cart.types";

/** Price of one unit including its customizations. */
export function unitPrice(item: CartItem): number {
  return item.basePrice + item.customizations.reduce((sum, c) => sum + c.priceModifier, 0);
}

export function lineTotal(item: CartItem): number {
  return unitPrice(item) * item.quantity;
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
