export interface CartItemCustomization {
  groupId: number;
  groupName: string;
  optionId: number;
  optionName: string;
  priceModifier: number;
}

export interface CartItem {
  id: string; // Unique cart line ID
  menuItemId: number;
  name: string;
  basePrice: number;
  quantity: number;
  customizations: CartItemCustomization[];
  specialInstructions?: string;
}

export interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}
