export interface CartItemCustomization {
  optionId: string;
  optionName: string;
  choiceId: string;
  choiceLabel: string;
  additionalPrice: number;
}

export interface CartItem {
  id: string; // Unique cart item ID
  menuItemId: number;
  name: string;
  basePrice: number;
  quantity: number;
  customizations: CartItemCustomization[];
  totalPrice: number; // Base + customizations × quantity
}

export interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}
