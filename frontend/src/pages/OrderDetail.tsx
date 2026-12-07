import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import OrderItemsList from "@/components/features/orders/OrderItemsList";
import OrderProgress from "@/components/features/orders/OrderProgress";
import OrderStatusBadge from "@/components/features/orders/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState, Spinner } from "@/components/ui/states";
import { useCancelOrder, useConfirmPayment, useOrder } from "@/hooks/useOrders";
import { getErrorMessage } from "@/lib/errors";
import {
  formatDateTime,
  formatPrice,
  formatTime,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  STATUS_LABELS,
} from "@/lib/format";
import type { Order } from "@/types/api";

const STATUS_MESSAGES: Record<Order["status"], string> = {
  pending: "We've received your order. The kitchen will start on it shortly.",
  preparing: "The kitchen is preparing your food.",
  ready: "Your order is ready! Pick it up at the Lowry late-night counter.",
  completed: "Picked up. Enjoy your food!",
  cancelled: "This order was cancelled.",
};

export default function OrderDetail() {
  const orderId = Number(useParams().orderId);
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: order, isLoading, error, refetch } = useOrder(orderId);
  const cancel = useCancelOrder();
  const confirmPayment = useConfirmPayment(orderId);
  const confirmedSession = useRef<string | null>(null);

  // Returning from Stripe Checkout: verify the session once
  const sessionId = searchParams.get("session_id");
  const checkout = searchParams.get("checkout");
  useEffect(() => {
    if (checkout === "success" && sessionId && confirmedSession.current !== sessionId) {
      confirmedSession.current = sessionId;
      confirmPayment.mutate(sessionId, { onSettled: () => setSearchParams({}, { replace: true }) });
    }
  }, [checkout, sessionId, confirmPayment, setSearchParams]);

  if (isLoading) return <LoadingState label="Loading order…" />;
  if (error || !order) {
    return (
      <div className="px-4 py-10">
        <ErrorState
          title="We couldn't load this order"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        to="/orders"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-orange-800 hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All orders
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Order #{order.id}</h1>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </div>

      <section
        aria-labelledby="status-heading"
        className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 id="status-heading" className="sr-only">
          Status
        </h2>
        <OrderProgress status={order.status} />
        {/* Announced by screen readers whenever the status changes via the WebSocket */}
        <p
          aria-live="polite"
          className={
            order.status === "ready"
              ? "mt-5 rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-900"
              : "mt-5 text-slate-700"
          }
        >
          <span className="sr-only">Status: {STATUS_LABELS[order.status]}. </span>
          {STATUS_MESSAGES[order.status]}
          {order.ready_at &&
            order.status === "ready" &&
            ` (ready at ${formatTime(order.ready_at)})`}
        </p>
      </section>

      {checkout === "cancelled" && order.payment_status !== "paid" && (
        <p role="alert" className="mb-6 rounded-md bg-amber-50 p-3 text-sm text-amber-950">
          Payment was cancelled. Your order is saved but unpaid; the counter can take payment at
          pickup.
        </p>
      )}
      {confirmPayment.isPending && (
        <p role="status" className="mb-6 flex items-center gap-2 text-sm text-slate-700">
          <Spinner /> Confirming your payment…
        </p>
      )}
      {confirmPayment.isError && (
        <p role="alert" className="bg-destructive/10 text-destructive mb-6 rounded-md p-3 text-sm">
          {getErrorMessage(confirmPayment.error)}
        </p>
      )}

      <section
        aria-labelledby="items-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 id="items-heading" className="mb-2 text-lg font-semibold">
          Items
        </h2>
        <OrderItemsList items={order.items} />
        {order.special_instructions && (
          <p className="mt-3 text-sm text-slate-700">
            <span className="font-medium">Notes:</span> {order.special_instructions}
          </p>
        )}
        <dl className="mt-4 space-y-1 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Placed</dt>
            <dd>{formatDateTime(order.created_at)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Payment</dt>
            <dd>
              {order.payment_method ? PAYMENT_METHOD_LABELS[order.payment_method] : "—"} ·{" "}
              {PAYMENT_STATUS_LABELS[order.payment_status]}
            </dd>
          </div>
          <div className="flex justify-between text-base font-bold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total_price)}</dd>
          </div>
        </dl>
      </section>

      {order.status === "pending" && (
        <div className="mt-6 flex flex-col items-start gap-2">
          <Button
            variant="outline"
            disabled={cancel.isPending}
            onClick={() => {
              if (window.confirm(`Cancel order #${order.id}?`)) cancel.mutate(order.id);
            }}
          >
            {cancel.isPending && <Spinner />}
            Cancel order
          </Button>
          {cancel.isError && (
            <p role="alert" className="text-destructive text-sm">
              {getErrorMessage(cancel.error)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
