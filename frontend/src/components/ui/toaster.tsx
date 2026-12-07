import { CheckCircle2, Info, X, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToastStore, type ToastTone } from "@/stores/toastStore";

const toneStyles: Record<ToastTone, string> = {
  info: "border-sky-200 bg-white",
  success: "border-emerald-300 bg-emerald-50",
  error: "border-red-300 bg-red-50",
};

const ToneIcon = { info: Info, success: CheckCircle2, error: XCircle };
const iconColor: Record<ToastTone, string> = {
  info: "text-sky-700",
  success: "text-emerald-700",
  error: "text-red-700",
};

/** Notification stack. A polite live region so screen readers announce each message. */
export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
    >
      {toasts.map((t) => {
        const Icon = ToneIcon[t.tone];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border p-4 shadow-lg",
              toneStyles[t.tone],
            )}
          >
            <Icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", iconColor[t.tone])} />
            <div className="flex-1">
              <p className="font-semibold text-slate-900">{t.title}</p>
              {t.description && <p className="text-sm text-slate-700">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded p-1 text-slate-600 hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-4" />
              <span className="sr-only">Dismiss notification</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
