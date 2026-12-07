import { Check } from "lucide-react";

import { STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/api";

const STEPS: OrderStatus[] = ["pending", "preparing", "ready", "completed"];

/** Step tracker for an order. The current step is marked with aria-current="step". */
export default function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="rounded-lg bg-red-50 p-4 font-medium text-red-900">This order was cancelled.</p>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <ol aria-label="Order progress" className="grid grid-cols-4 gap-2">
      {STEPS.map((step, index) => {
        const done = index < currentIndex || status === "completed";
        const current = index === currentIndex && status !== "completed";
        return (
          <li
            key={step}
            aria-current={current ? "step" : undefined}
            className="flex flex-col items-center gap-2 text-center"
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold",
                done && "border-emerald-600 bg-emerald-600 text-white",
                current && "border-orange-700 bg-orange-700 text-white ring-4 ring-orange-200",
                !done && !current && "border-slate-300 bg-white text-slate-500",
              )}
            >
              {done ? <Check aria-hidden="true" className="size-5" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-xs sm:text-sm",
                current ? "font-semibold text-slate-900" : "text-slate-600",
              )}
            >
              {STATUS_LABELS[step]}
              {done && <span className="sr-only"> (done)</span>}
              {current && <span className="sr-only"> (current step)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
