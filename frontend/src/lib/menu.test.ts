import { describe, expect, it } from "vitest";

import { cartCount, cartTotal, lineTotal } from "@/lib/cart";
import { getErrorMessage } from "@/lib/errors";
import { formatPrice, parseApiDate } from "@/lib/format";
import { categoryEmoji, selectionPrice, validateSelections } from "@/lib/menu";
import { cheesePizza } from "@/test/fixtures";
import type { CartItem } from "@/types/cart.types";

describe("validateSelections", () => {
  it("requires a choice for required groups", () => {
    expect(validateSelections(cheesePizza, {})).toEqual({ 10: "Choose a crust." });
  });

  it("enforces the maximum for multi-select groups", () => {
    const errors = validateSelections(cheesePizza, { 10: [100], 11: [110, 111, 112] });
    expect(errors).toEqual({ 11: "Choose at most 2." });
  });

  it("passes when every rule is satisfied", () => {
    expect(validateSelections(cheesePizza, { 10: [101], 11: [110] })).toEqual({});
  });
});

describe("selectionPrice", () => {
  it("adds option price modifiers to the base price", () => {
    expect(selectionPrice(cheesePizza, { 10: [101], 11: [110, 111] })).toBeCloseTo(12.5);
  });
});

describe("cart maths", () => {
  const line: CartItem = {
    id: "a",
    menuItemId: 1,
    name: "Cheese Pizza",
    basePrice: 8.5,
    quantity: 2,
    customizations: [
      { groupId: 10, groupName: "Crust", optionId: 101, optionName: "GF", priceModifier: 2 },
    ],
  };

  it("multiplies the unit price including customizations", () => {
    expect(lineTotal(line)).toBe(21);
    expect(cartTotal([line, { ...line, id: "b", quantity: 1 }])).toBe(31.5);
    expect(cartCount([line, { ...line, id: "b", quantity: 1 }])).toBe(3);
  });
});

describe("formatting helpers", () => {
  it("formats API decimal strings as dollars", () => {
    expect(formatPrice("8.5")).toBe("$8.50");
  });

  it("treats naive API timestamps as UTC", () => {
    expect(parseApiDate("2025-12-01T22:00:00").toISOString()).toBe("2025-12-01T22:00:00.000Z");
  });

  it("picks an emoji per category", () => {
    expect(categoryEmoji("Pizza")).toBe("🍕");
    expect(categoryEmoji("Something else")).toBe("🍽️");
  });

  it("extracts FastAPI error details", () => {
    const err = Object.assign(new Error("Request failed"), {
      isAxiosError: true,
      response: { status: 400, data: { detail: "Category does not exist" } },
    });
    expect(getErrorMessage(err)).toBe("Category does not exist");
  });
});
