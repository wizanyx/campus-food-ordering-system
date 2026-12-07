import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import type { StudentRegisterPayload, TokenResponse, User } from "@/types/api";

export interface Credentials {
  email: string;
  password: string;
}

async function loginRequest({ email, password }: Credentials): Promise<User> {
  const { data: token } = await api.post<TokenResponse>("/auth/login", { email, password });
  const { data: user } = await api.get<User>("/users/me", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  useAuthStore.getState().setSession(token.access_token, user);
  return user;
}

export function useLogin() {
  return useMutation({ mutationFn: loginRequest });
}

export function useRegister() {
  return useMutation({
    mutationFn: async (payload: StudentRegisterPayload) => {
      await api.post("/auth/register/student", payload);
      return loginRequest({ email: payload.email, password: payload.password });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    useAuthStore.getState().logout();
    useCartStore.getState().clearCart();
    queryClient.clear();
  };
}

/** Where each role lands after signing in. */
export function homePathFor(user: Pick<User, "role"> | null): string {
  if (!user) return "/login";
  if (user.role === "worker") return "/worker";
  if (user.role === "admin") return "/admin";
  return "/menu";
}
