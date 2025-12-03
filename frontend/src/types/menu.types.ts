export interface MenuItemOption {
  id: string;
  name: string;
  type: "radio" | "checkbox";
  choices: {
    id: string;
    label: string;
    price?: number; // Additional cost
  }[];
  required: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  options: MenuItemOption[];
}

export interface Category {
  id: string;
  name: string;
  displayName: string;
}
