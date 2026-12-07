import type { OrderStatus, UserRole } from "@/types/api";

export const queryKeys = {
  config: ["config"] as const,
  hours: ["operating-hours"] as const,
  categories: (includeInactive = false) => ["categories", { includeInactive }] as const,
  items: (availableOnly = true) => ["items", { availableOnly }] as const,
  orders: {
    all: ["orders"] as const,
    lists: ["orders", "list"] as const,
    list: (statuses?: OrderStatus[]) => ["orders", "list", { statuses: statuses ?? [] }] as const,
    detail: (id: number) => ["orders", "detail", id] as const,
  },
  users: (role?: UserRole) => ["users", { role: role ?? null }] as const,
};
