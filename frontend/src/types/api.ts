// Types mirroring the FastAPI Pydantic schemas. Decimal fields arrive as strings.

export type UserRole = "student" | "worker" | "admin";

export type OrderStatus = "pending" | "preparing" | "ready" | "completed" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type PaymentMethod = "cash" | "card" | "dining_dollars";
export type CustomizationType = "choice" | "removal" | "addition";

export interface NotificationPreferences {
  email?: boolean;
  sms?: boolean;
  push?: boolean;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  college_id_number?: string | null;
  phone_number?: string | null;
  notification_preferences?: NotificationPreferences | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface Category {
  id: number;
  name: string;
  display_order: number;
  is_active: boolean;
}

export interface CustomizationOption {
  id: number;
  customization_group_id: number;
  name: string;
  price_modifier: string;
  max_quantity: number;
  display_order: number;
}

export interface CustomizationGroup {
  id: number;
  menu_item_id: number;
  name: string;
  type: CustomizationType;
  is_required: boolean;
  min_selections: number;
  max_selections: number;
  display_order: number;
  options: CustomizationOption[];
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  base_price: string;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  customization_groups: CustomizationGroup[];
}

export interface OrderItemCustomization {
  id: number;
  customization_option_id: number;
  option_name: string;
  price_modifier: string;
  quantity: number;
}

export interface OrderItem {
  id: number;
  menu_item_id: number;
  item_name: string;
  quantity: number;
  price_at_time: string;
  special_instructions: string | null;
  customizations: OrderItemCustomization[];
}

export interface Order {
  id: number;
  user_id: number;
  customer_name: string;
  status: OrderStatus;
  total_price: string;
  special_instructions: string | null;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  paid_at: string | null;
  created_at: string;
  ready_at: string | null;
  completed_at: string | null;
  items: OrderItem[];
}

export interface OperatingHours {
  id: number;
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_active: boolean;
}

export interface PublicConfig {
  app_name: string;
  stripe_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
}

export interface CheckoutResponse {
  checkout_url: string | null;
  order: Order;
}

export interface OrderEvent {
  type: "order.created" | "order.updated";
  order: Order;
}

// Request payloads
export interface OrderCreatePayload {
  items: {
    menu_item_id: number;
    quantity: number;
    special_instructions?: string | null;
    customizations: { customization_option_id: number; quantity: number }[];
  }[];
  special_instructions?: string | null;
  payment_method: PaymentMethod;
}

export interface StudentRegisterPayload {
  email: string;
  full_name: string;
  password: string;
  college_id_number: string;
  phone_number: string;
}

export interface MenuItemPayload {
  name: string;
  description: string | null;
  base_price: string;
  category_id: number;
  is_available: boolean;
}

export interface CategoryPayload {
  name: string;
  display_order: number;
  is_active: boolean;
}

export interface StaffPayload {
  email: string;
  full_name: string;
  password: string;
}
