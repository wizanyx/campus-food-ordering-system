import type { CustomizationGroup, MenuItem } from "@/types/api";

const CATEGORY_EMOJI: [RegExp, string][] = [
  [/pizza/i, "🍕"],
  [/grill|burger/i, "🍔"],
  [/wing|side/i, "🍗"],
  [/drink|dessert|shake/i, "🥤"],
];

export function categoryEmoji(name: string | undefined): string {
  return CATEGORY_EMOJI.find(([pattern]) => name && pattern.test(name))?.[1] ?? "🍽️";
}

/** Selected option ids per customization group id. */
export type Selections = Record<number, number[]>;

export function isSingleChoice(group: CustomizationGroup): boolean {
  return group.max_selections === 1;
}

export function minSelections(group: CustomizationGroup): number {
  return Math.max(group.min_selections, group.is_required ? 1 : 0);
}

/** Mirror of the server-side rules, so mistakes are caught before submitting. */
export function validateSelections(item: MenuItem, selections: Selections): Record<number, string> {
  const errors: Record<number, string> = {};
  for (const group of item.customization_groups) {
    const count = selections[group.id]?.length ?? 0;
    const min = minSelections(group);
    if (count < min) {
      errors[group.id] =
        min === 1 ? `Choose a ${group.name.toLowerCase()}.` : `Choose at least ${min} options.`;
    } else if (count > group.max_selections) {
      errors[group.id] = `Choose at most ${group.max_selections}.`;
    }
  }
  return errors;
}

export function selectionPrice(item: MenuItem, selections: Selections): number {
  let price = Number(item.base_price);
  for (const group of item.customization_groups) {
    for (const option of group.options) {
      if (selections[group.id]?.includes(option.id)) price += Number(option.price_modifier);
    }
  }
  return price;
}
