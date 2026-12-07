import type { Category, MenuItem, Order, User } from "@/types/api";

const timestamps = { created_at: "2025-12-01T22:00:00", updated_at: "2025-12-01T22:00:00" };

export const categories: Category[] = [
  { id: 1, name: "Pizza", display_order: 0, is_active: true },
  { id: 2, name: "Wings & Sides", display_order: 1, is_active: true },
];

export const cheesePizza: MenuItem = {
  id: 1,
  category_id: 1,
  name: "Cheese Pizza",
  description: "Hand-stretched crust and mozzarella.",
  base_price: "8.50",
  image_url: null,
  is_available: true,
  ...timestamps,
  customization_groups: [
    {
      id: 10,
      menu_item_id: 1,
      name: "Crust",
      type: "choice",
      is_required: true,
      min_selections: 1,
      max_selections: 1,
      display_order: 0,
      options: [
        {
          id: 100,
          customization_group_id: 10,
          name: "Classic",
          price_modifier: "0.00",
          max_quantity: 1,
          display_order: 0,
        },
        {
          id: 101,
          customization_group_id: 10,
          name: "Gluten-free",
          price_modifier: "2.00",
          max_quantity: 1,
          display_order: 1,
        },
      ],
    },
    {
      id: 11,
      menu_item_id: 1,
      name: "Toppings",
      type: "addition",
      is_required: false,
      min_selections: 0,
      max_selections: 2,
      display_order: 1,
      options: [
        {
          id: 110,
          customization_group_id: 11,
          name: "Pepperoni",
          price_modifier: "1.25",
          max_quantity: 1,
          display_order: 0,
        },
        {
          id: 111,
          customization_group_id: 11,
          name: "Mushrooms",
          price_modifier: "0.75",
          max_quantity: 1,
          display_order: 1,
        },
        {
          id: 112,
          customization_group_id: 11,
          name: "Olives",
          price_modifier: "0.75",
          max_quantity: 1,
          display_order: 2,
        },
      ],
    },
  ],
};

export const mozzarellaSticks: MenuItem = {
  id: 2,
  category_id: 2,
  name: "Mozzarella Sticks",
  description: "Six breaded sticks with marinara.",
  base_price: "5.25",
  image_url: null,
  is_available: true,
  ...timestamps,
  customization_groups: [],
};

export const menuItems = [cheesePizza, mozzarellaSticks];

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    email: "student@example.com",
    full_name: "Sam Student",
    role: "student",
    is_active: true,
    college_id_number: "S1000001",
    phone_number: "+13305550101",
    notification_preferences: { email: true, sms: false },
    ...timestamps,
    ...overrides,
  };
}

export function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 7,
    user_id: 1,
    customer_name: "Sam Student",
    status: "pending",
    total_price: "5.25",
    special_instructions: null,
    payment_status: "pending",
    payment_method: "cash",
    paid_at: null,
    created_at: "2025-12-01T22:15:00",
    ready_at: null,
    completed_at: null,
    items: [
      {
        id: 70,
        menu_item_id: 2,
        item_name: "Mozzarella Sticks",
        quantity: 1,
        price_at_time: "5.25",
        special_instructions: null,
        customizations: [],
      },
    ],
    ...overrides,
  };
}
