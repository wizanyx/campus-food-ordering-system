import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { Category, MenuItem, OperatingHours, PublicConfig } from "@/types/api";

export function useCategories(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.categories(includeInactive),
    queryFn: async () =>
      (
        await api.get<Category[]>("/categories", {
          params: { include_inactive: includeInactive },
        })
      ).data,
  });
}

export function useMenuItems(availableOnly = true) {
  return useQuery({
    queryKey: queryKeys.items(availableOnly),
    queryFn: async () =>
      (await api.get<MenuItem[]>("/items", { params: { available_only: availableOnly } })).data,
  });
}

export function useOperatingHours() {
  return useQuery({
    queryKey: queryKeys.hours,
    queryFn: async () => (await api.get<OperatingHours[]>("/operating-hours")).data,
    staleTime: 1000 * 60 * 10,
  });
}

export function usePublicConfig() {
  return useQuery({
    queryKey: queryKeys.config,
    queryFn: async () => (await api.get<PublicConfig>("/config")).data,
    staleTime: Infinity,
  });
}
