import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import OrderStatusBadge from "@/components/features/orders/OrderStatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useOrders } from "@/hooks/useOrders";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/types/api";

const ACTIVE = new Set(["pending", "preparing", "ready"]);

function OrderRow({ order }: { order: Order }) {
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <li>
      <Link
        to={`/orders/${order.id}`}
        className="focus-visible:ring-ring/60 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:outline-none"
      >
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">Order #{order.id}</span>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {formatDateTime(order.created_at)} · {itemCount} item{itemCount === 1 ? "" : "s"} ·{" "}
            {order.items.map((i) => i.item_name).join(", ")}
          </p>
        </div>
        <span className="font-semibold text-slate-900">{formatPrice(order.total_price)}</span>
        <ChevronRight aria-hidden="true" className="size-5 text-slate-500" />
      </Link>
    </li>
  );
}

export default function Orders() {
  const { data: orders, isLoading, error, refetch } = useOrders();

  if (isLoading) return <LoadingState label="Loading your orders…" />;
  if (error) {
    return (
      <div className="px-4 py-10">
        <ErrorState
          title="We couldn't load your orders"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const active = orders?.filter((o) => ACTIVE.has(o.status)) ?? [];
  const past = orders?.filter((o) => !ACTIVE.has(o.status)) ?? [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader title="My orders" description="Status updates appear here automatically." />
      {orders?.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="No orders yet"
          description="Your late-night cravings will show up here."
          action={
            <Button asChild>
              <Link to="/menu">Order something</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          <section aria-labelledby="active-heading">
            <h2 id="active-heading" className="mb-3 text-lg font-semibold">
              In progress
            </h2>
            {active.length > 0 ? (
              <ul className="space-y-3">
                {active.map((o) => (
                  <OrderRow key={o.id} order={o} />
                ))}
              </ul>
            ) : (
              <p className="text-slate-600">Nothing cooking right now.</p>
            )}
          </section>
          {past.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2 id="past-heading" className="mb-3 text-lg font-semibold">
                Past orders
              </h2>
              <ul className="space-y-3">
                {past.map((o) => (
                  <OrderRow key={o.id} order={o} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
