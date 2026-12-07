import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type {
  Category,
  CategoryPayload,
  MenuItem,
  MenuItemPayload,
  StaffPayload,
  User,
  UserRole,
} from "@/types/api";

export function useUsers(role?: UserRole) {
  return useQuery({
    queryKey: queryKeys.users(role),
    queryFn: async () => (await api.get<User[]>("/users", { params: { role } })).data,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ role, ...payload }: StaffPayload & { role: "worker" | "admin" }) =>
      (await api.post<User>(`/auth/register/${role}`, payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...changes }: { id: number; is_active?: boolean }) =>
      (await api.patch<User>(`/users/${id}`, changes)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

function useMenuMutation<TVars>(fn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["items"] });
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useSaveMenuItem() {
  return useMenuMutation(async ({ id, ...payload }: MenuItemPayload & { id?: number }) =>
    id
      ? (await api.patch<MenuItem>(`/items/${id}`, payload)).data
      : (await api.post<MenuItem>("/items", payload)).data,
  );
}

export function useToggleMenuItem() {
  return useMenuMutation(
    async ({ id, is_available }: { id: number; is_available: boolean }) =>
      (await api.patch<MenuItem>(`/items/${id}`, { is_available })).data,
  );
}

export function useDeleteMenuItem() {
  return useMenuMutation(async (id: number) => api.delete(`/items/${id}`));
}

export function useSaveCategory() {
  return useMenuMutation(async ({ id, ...payload }: Partial<CategoryPayload> & { id?: number }) =>
    id
      ? (await api.patch<Category>(`/categories/${id}`, payload)).data
      : (await api.post<Category>("/categories", payload)).data,
  );
}

export function useDeleteCategory() {
  return useMenuMutation(async (id: number) => api.delete(`/categories/${id}`));
}
