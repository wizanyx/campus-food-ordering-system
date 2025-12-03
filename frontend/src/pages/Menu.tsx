import { useMemo, useState } from "react";

import MenuItem from "@/components/features/menu/MenuItem";
import CategoryNav from "@/components/layout/CategoryNav";
import NavBar from "@/components/layout/NavBar";
import type { Category, MenuItem as MenuItemType } from "@/types/menu.types";

// Mock menu data - replace with API call later
const MOCK_MENU: MenuItemType[] = [
  {
    id: 1,
    name: "Margherita Pizza",
    description: "Classic pizza with tomato sauce, mozzarella, and basil",
    price: 12.99,
    category: "pizza",
    options: [
      {
        id: "size",
        name: "Size",
        type: "radio",
        required: true,
        choices: [
          { id: "small", label: 'Small (10")', price: 0 },
          { id: "medium", label: 'Medium (12")', price: 3 },
          { id: "large", label: 'Large (14")', price: 5 },
        ],
      },
      {
        id: "extras",
        name: "Add Extras",
        type: "checkbox",
        required: false,
        choices: [
          { id: "extra-cheese", label: "Extra Cheese", price: 2 },
          { id: "olives", label: "Olives", price: 1.5 },
          { id: "mushrooms", label: "Mushrooms", price: 1.5 },
        ],
      },
    ],
  },
  {
    id: 2,
    name: "Pepperoni Pizza",
    description: "Loaded with pepperoni and mozzarella cheese",
    price: 14.99,
    category: "pizza",
    options: [
      {
        id: "size",
        name: "Size",
        type: "radio",
        required: true,
        choices: [
          { id: "small", label: 'Small (10")', price: 0 },
          { id: "medium", label: 'Medium (12")', price: 3 },
          { id: "large", label: 'Large (14")', price: 5 },
        ],
      },
      {
        id: "extras",
        name: "Add Extras",
        type: "checkbox",
        required: false,
        choices: [
          { id: "extra-cheese", label: "Extra Cheese", price: 2 },
          { id: "extra-pepperoni", label: "Extra Pepperoni", price: 3 },
        ],
      },
    ],
  },
  {
    id: 3,
    name: "Club Sandwich",
    description: "Triple-decker with turkey, bacon, lettuce, and tomato",
    price: 9.99,
    category: "sandwich",
    options: [
      {
        id: "bread",
        name: "Bread Type",
        type: "radio",
        required: true,
        choices: [
          { id: "white", label: "White Bread", price: 0 },
          { id: "wheat", label: "Wheat Bread", price: 0 },
          { id: "sourdough", label: "Sourdough", price: 1 },
        ],
      },
      {
        id: "temperature",
        name: "Temperature",
        type: "radio",
        required: true,
        choices: [
          { id: "cold", label: "Cold", price: 0 },
          { id: "hot", label: "Hot/Toasted", price: 0 },
        ],
      },
      {
        id: "extras",
        name: "Add Extras",
        type: "checkbox",
        required: false,
        choices: [
          { id: "extra-bacon", label: "Extra Bacon", price: 2 },
          { id: "avocado", label: "Avocado", price: 2.5 },
          { id: "cheese", label: "Cheese", price: 1 },
        ],
      },
    ],
  },
  {
    id: 4,
    name: "Caesar Salad",
    description: "Romaine lettuce with Caesar dressing and croutons",
    price: 8.99,
    category: "salad",
    options: [
      {
        id: "protein",
        name: "Add Protein",
        type: "radio",
        required: false,
        choices: [
          { id: "none", label: "No Protein", price: 0 },
          { id: "chicken", label: "Grilled Chicken", price: 4 },
          { id: "shrimp", label: "Shrimp", price: 5 },
        ],
      },
      {
        id: "dressing",
        name: "Dressing Amount",
        type: "radio",
        required: true,
        choices: [
          { id: "light", label: "Light", price: 0 },
          { id: "normal", label: "Normal", price: 0 },
          { id: "extra", label: "Extra", price: 0 },
        ],
      },
    ],
  },
  {
    id: 5,
    name: "French Fries",
    description: "Crispy golden fries",
    price: 4.99,
    category: "sides",
    options: [
      {
        id: "size",
        name: "Size",
        type: "radio",
        required: true,
        choices: [
          { id: "regular", label: "Regular", price: 0 },
          { id: "large", label: "Large", price: 2 },
        ],
      },
      {
        id: "seasoning",
        name: "Seasoning",
        type: "radio",
        required: true,
        choices: [
          { id: "salt", label: "Salt", price: 0 },
          { id: "cajun", label: "Cajun", price: 0.5 },
          { id: "garlic", label: "Garlic Parmesan", price: 0.5 },
        ],
      },
    ],
  },
  {
    id: 6,
    name: "Chicken Wings",
    description: "Crispy wings with your choice of sauce",
    price: 11.99,
    category: "sides",
    options: [
      {
        id: "quantity",
        name: "Quantity",
        type: "radio",
        required: true,
        choices: [
          { id: "6pc", label: "6 Pieces", price: 0 },
          { id: "12pc", label: "12 Pieces", price: 6 },
          { id: "24pc", label: "24 Pieces", price: 14 },
        ],
      },
      {
        id: "sauce",
        name: "Sauce",
        type: "radio",
        required: true,
        choices: [
          { id: "buffalo", label: "Buffalo", price: 0 },
          { id: "bbq", label: "BBQ", price: 0 },
          { id: "honey-mustard", label: "Honey Mustard", price: 0 },
        ],
      },
    ],
  },
];

const CATEGORIES: Category[] = [
  { id: "pizza", name: "pizza", displayName: "🍕 Pizza" },
  { id: "sandwich", name: "sandwich", displayName: "🥪 Sandwiches" },
  { id: "salad", name: "salad", displayName: "🥗 Salads" },
  { id: "sides", name: "sides", displayName: "🍟 Sides" },
];

export default function Menu() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredItems = useMemo(() => {
    let items = MOCK_MENU;

    // Filter by category
    if (activeCategory !== "all") {
      items = items.filter((item) => item.category === activeCategory);
    }

    // Filter by search term
    if (searchTerm) {
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    return items;
  }, [activeCategory, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar searchTerm={searchTerm} onSearchChange={setSearchTerm} showSearch={true} />
      <CategoryNav
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search Results Info */}
        {searchTerm && (
          <div className="mb-6">
            <p className="text-lg text-gray-600">
              Found <span className="font-bold">{filteredItems.length}</span> item
              {filteredItems.length !== 1 ? "s" : ""} for &quot;{searchTerm}&quot;
            </p>
          </div>
        )}

        {/* Menu Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <MenuItem key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <div className="mb-4 text-6xl">🔍</div>
            <h3 className="mb-2 text-2xl font-bold text-gray-800">No items found</h3>
            <p className="text-gray-600">Try adjusting your search or category filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
