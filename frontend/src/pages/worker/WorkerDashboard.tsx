import { useState } from "react";

import OrderTicket from "@/components/features/orders/OrderTicket";
import PageHeader from "@/components/layout/PageHeader";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useOrders, useUpdateOrderStatus } from "@/hooks/useOrders";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { useConnectionStore } from "@/stores/connectionStore";
import { toast } from "@/stores/toastStore";
import type { Order, OrderStatus } from "@/types/api";

const COLUMNS: { status: OrderStatus; title: string; empty: string; accent: string }[] = [
  { status: "pending", title: "New", empty: "No new orders.", accent: "border-t-sky-500" },
  {
    status: "preparing",
    title: "Preparing",
    empty: "Nothing on the grill.",
    accent: "border-t-amber-500",
  },
  {
    status: "ready",
    title: "Ready for pickup",
    empty: "Nothing waiting.",
    accent: "border-t-emerald-500",
  },
];

const BOARD_STATUSES: OrderStatus[] = ["pending", "preparing", "ready"];

export default function WorkerDashboard() {
  const live = useConnectionStore((s) => s.status === "open");
  // Poll as a fallback only while the live socket is down
  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useOrders(BOARD_STATUSES, {
    refetchInterval: live ? undefined : 15_000,
  });
  const updateStatus = useUpdateOrderStatus();
  const [pending, setPending] = useState<Record<number, OrderStatus>>({});

  const handleAction = (order: Order, next: OrderStatus) => {
    if (next === "cancelled" && !window.confirm(`Cancel order #${order.id}?`)) return;
    setPending((p) => ({ ...p, [order.id]: next }));
    updateStatus.mutate(
      { orderId: order.id, status: next },
      {
        onError: (err) => toast.error(`Couldn't update order #${order.id}`, getErrorMessage(err)),
        onSettled: () => setPending(({ [order.id]: _done, ...rest }) => rest),
      },
    );
  };

  if (isLoading) return <LoadingState label="Loading orders…" />;
  if (error) {
    return (
      <div className="px-4 py-10">
        <ErrorState title="We couldn't load orders" error={error} onRetry={() => void refetch()} />
      </div>
    );
  }

  // Oldest first, so the kitchen works in order
  const byStatus = (status: OrderStatus) =>
    (orders ?? [])
      .filter((o) => o.status === status)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Order board"
        description="New orders appear instantly. Students are notified when you mark an order ready."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {COLUMNS.map((column) => {
          const columnOrders = byStatus(column.status);
          const headingId = `column-${column.status}`;
          return (
            <section
              key={column.status}
              aria-labelledby={headingId}
              className={cn("rounded-xl border-t-4 bg-slate-100/80 p-3", column.accent)}
            >
              <h2
                id={headingId}
                className="mb-3 flex items-center justify-between px-1 font-semibold"
              >
                {column.title}
                <span className="rounded-full bg-white px-2 py-0.5 text-sm text-slate-700">
                  {columnOrders.length}
                  <span className="sr-only"> orders</span>
                </span>
              </h2>
              {columnOrders.length === 0 ? (
                <p className="px-1 py-6 text-center text-sm text-slate-600">{column.empty}</p>
              ) : (
                <ul className="space-y-3">
                  {columnOrders.map((order) => (
                    <li key={order.id}>
                      <OrderTicket
                        order={order}
                        onAction={handleAction}
                        pendingStatus={pending[order.id]}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
