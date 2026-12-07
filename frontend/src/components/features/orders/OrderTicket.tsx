import { CreditCard, MessageSquare } from "lucide-react";

import OrderItemsList from "@/components/features/orders/OrderItemsList";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/states";
import {
  formatPrice,
  formatTime,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/api";

interface Action {
  label: string;
  next: OrderStatus;
  variant?: "default" | "outline";
}

const NEXT_ACTIONS: Partial<Record<OrderStatus, Action[]>> = {
  pending: [
    { label: "Start preparing", next: "preparing" },
    { label: "Cancel", next: "cancelled", variant: "outline" },
  ],
  preparing: [{ label: "Mark ready", next: "ready" }],
  ready: [{ label: "Picked up", next: "completed" }],
};

interface OrderTicketProps {
  order: Order;
  onAction: (order: Order, next: OrderStatus) => void;
  pendingStatus?: OrderStatus;
}

/** A kitchen ticket on the worker board. */
export default function OrderTicket({ order, onAction, pendingStatus }: OrderTicketProps) {
  const headingId = `order-${order.id}-heading`;
  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "rounded-xl border bg-white p-4 shadow-sm",
        order.status === "ready" ? "border-emerald-300" : "border-slate-200",
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3 id={headingId} className="text-lg font-bold text-slate-900">
            Order #{order.id}
          </h3>
          <p className="text-sm text-slate-600">
            {order.customer_name} ·{" "}
            <time dateTime={order.created_at}>{formatTime(order.created_at)}</time>
          </p>
        </div>
        <p className="font-semibold text-slate-900">{formatPrice(order.total_price)}</p>
      </header>

      <div className="mt-2">
        <OrderItemsList items={order.items} showPrices={false} />
      </div>

      {order.special_instructions && (
        <p className="mt-2 flex gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-950">
          <MessageSquare aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {order.special_instructions}
        </p>
      )}

      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-700">
        <CreditCard aria-hidden="true" className="size-3.5" />
        {order.payment_method ? PAYMENT_METHOD_LABELS[order.payment_method] : "—"} ·{" "}
        <span className={order.payment_status === "paid" ? "font-semibold text-emerald-800" : ""}>
          {PAYMENT_STATUS_LABELS[order.payment_status]}
        </span>
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {NEXT_ACTIONS[order.status]?.map((action) => (
          <Button
            key={action.next}
            variant={action.variant ?? "default"}
            size="sm"
            disabled={pendingStatus !== undefined}
            onClick={() => onAction(order, action.next)}
            aria-label={`${action.label}: order #${order.id}`}
            className={action.variant === "outline" ? "" : "flex-1"}
          >
            {pendingStatus === action.next && <Spinner />}
            {action.label}
          </Button>
        ))}
      </div>
    </article>
  );
}
