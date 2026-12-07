import { STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/api";

// Text colours are the 800/900 shades so every badge meets WCAG AA contrast.
const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-sky-100 text-sky-900 ring-sky-200",
  preparing: "bg-amber-100 text-amber-900 ring-amber-200",
  ready: "bg-emerald-100 text-emerald-900 ring-emerald-300",
  completed: "bg-slate-100 text-slate-800 ring-slate-200",
  cancelled: "bg-red-100 text-red-900 ring-red-200",
};

export default function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        STATUS_STYLES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
