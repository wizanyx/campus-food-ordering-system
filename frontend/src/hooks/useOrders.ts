import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { CheckoutResponse, Order, OrderCreatePayload, OrderStatus } from "@/types/api";

export function useOrders(statuses?: OrderStatus[], options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: queryKeys.orders.list(statuses),
    queryFn: async () => {
      const params = new URLSearchParams();
      statuses?.forEach((s) => params.append("status_filter", s));
      return (await api.get<Order[]>("/orders", { params })).data;
    },
    refetchInterval: options?.refetchInterval,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: async () => (await api.get<Order>(`/orders/${id}`)).data,
    enabled: Number.isFinite(id),
  });
}

/** Write a fresh copy of an order into the detail cache and refresh every order list. */
export function storeOrder(queryClient: QueryClient, order: Order) {
  queryClient.setQueryData(queryKeys.orders.detail(order.id), order);
  void queryClient.invalidateQueries({ queryKey: queryKeys.orders.lists });
}

export interface PlaceOrderResult {
  order: Order;
  /** Set when the student must finish paying on Stripe's hosted checkout page. */
  checkoutUrl: string | null;
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: OrderCreatePayload): Promise<PlaceOrderResult> => {
      const { data: order } = await api.post<Order>("/orders", payload);
      if (payload.payment_method !== "card") return { order, checkoutUrl: null };
      const { data } = await api.post<CheckoutResponse>(`/payments/${order.id}/checkout`);
      return { order: data.order, checkoutUrl: data.checkout_url };
    },
    onSuccess: ({ order }) => storeOrder(queryClient, order),
  });
}

export function useConfirmPayment(orderId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) =>
      (
        await api.post<CheckoutResponse>(`/payments/${orderId}/confirm`, {
          session_id: sessionId,
        })
      ).data.order,
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: number) =>
      (await api.post<Order>(`/orders/${orderId}/cancel`)).data,
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

/** Staff status change with an optimistic update so the board responds instantly. */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: OrderStatus }) =>
      (await api.patch<Order>(`/orders/${orderId}/status`, { status })).data,
    onMutate: async ({ orderId, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.orders.lists });
      const snapshots = queryClient.getQueriesData<Order[]>({ queryKey: queryKeys.orders.lists });
      queryClient.setQueriesData<Order[]>({ queryKey: queryKeys.orders.lists }, (orders) =>
        orders?.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
      return { snapshots };
    },
    onError: (_error, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}
