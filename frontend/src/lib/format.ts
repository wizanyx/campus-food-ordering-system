import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/api";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Format a number or a Decimal string from the API as US dollars. */
export function formatPrice(value: number | string): string {
  return currency.format(typeof value === "string" ? Number(value) : value);
}

/** API timestamps are naive UTC; treat them as UTC before formatting locally. */
export function parseApiDate(value: string): Date {
  return new Date(/[zZ]|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`);
}

export function formatTime(value: string): string {
  return parseApiDate(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(value: string): string {
  return parseApiDate(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Received",
  preparing: "Preparing",
  ready: "Ready for pickup",
  completed: "Picked up",
  cancelled: "Cancelled",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  dining_dollars: "Dining Dollars",
  cash: "Cash at pickup",
  card: "Card",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Unpaid",
  paid: "Paid",
  refunded: "Refunded",
};
