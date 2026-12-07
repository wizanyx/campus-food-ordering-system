import { ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import CartItem from "@/components/features/cart/CartItem";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { EmptyState, Spinner } from "@/components/ui/states";
import { Textarea } from "@/components/ui/textarea";
import { usePublicConfig } from "@/hooks/useMenu";
import { usePlaceOrder } from "@/hooks/useOrders";
import { cartCount, cartTotal } from "@/lib/cart";
import { getErrorMessage } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "@/stores/toastStore";
import type { PaymentMethod } from "@/types/api";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: "dining_dollars", label: "Dining Dollars", hint: "Swipe your college ID at pickup" },
  { value: "cash", label: "Cash", hint: "Pay at the counter when you pick up" },
  { value: "card", label: "Credit / debit card", hint: "Pay now online" },
];

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("dining_dollars");
  const [notes, setNotes] = useState("");
  const placeOrder = usePlaceOrder();
  const config = usePublicConfig();

  if (items.length === 0) {
    return (
      <div className="px-4">
        <EmptyState
          icon={<ShoppingBag className="mx-auto size-14" />}
          title="Your cart is empty"
          description="Add something tasty from tonight's menu."
          action={
            <Button asChild size="lg">
              <Link to="/menu">Browse the menu</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const total = cartTotal(items);
  const count = cartCount(items);
  const demoCard = paymentMethod === "card" && config.data && !config.data.stripe_enabled;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    placeOrder.mutate(
      {
        payment_method: paymentMethod,
        special_instructions: notes.trim() || null,
        items: items.map((item) => ({
          menu_item_id: item.menuItemId,
          quantity: item.quantity,
          special_instructions: item.specialInstructions ?? null,
          customizations: item.customizations.map((c) => ({
            customization_option_id: c.optionId,
            quantity: 1,
          })),
        })),
      },
      {
        onSuccess: ({ order, checkoutUrl }) => {
          clearCart();
          if (checkoutUrl) {
            window.location.assign(checkoutUrl);
            return;
          }
          toast.success(`Order #${order.id} placed`, "We'll let you know when it's ready.");
          navigate(`/orders/${order.id}`);
        },
      },
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Your cart"
        description={`${count} item${count === 1 ? "" : "s"}`}
        actions={
          <Button variant="outline" onClick={clearCart}>
            <Trash2 aria-hidden="true" />
            Clear cart
          </Button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul aria-label="Items in your cart" className="space-y-4">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </ul>

        <form
          onSubmit={handleSubmit}
          aria-labelledby="checkout-heading"
          className="h-fit space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24"
        >
          <h2 id="checkout-heading" className="text-xl font-semibold">
            Checkout
          </h2>

          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium text-slate-900">Payment method</legend>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
              className="gap-2"
            >
              {PAYMENT_OPTIONS.map((option) => (
                <div
                  key={option.value}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 has-[button[data-state=checked]]:border-orange-600 has-[button[data-state=checked]]:bg-orange-50"
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`pay-${option.value}`}
                    aria-describedby={`pay-${option.value}-hint`}
                    className="mt-0.5"
                  />
                  <div>
                    <Label htmlFor={`pay-${option.value}`} className="cursor-pointer">
                      {option.label}
                    </Label>
                    <p id={`pay-${option.value}-hint`} className="text-xs text-slate-600">
                      {option.hint}
                    </p>
                  </div>
                </div>
              ))}
            </RadioGroup>
            {demoCard && (
              <p className="rounded-md bg-sky-50 p-2 text-xs text-sky-950">
                Demo mode: no payment provider is configured, so card payments are simulated and no
                real charge is made.
              </p>
            )}
          </fieldset>

          <div className="grid gap-1.5">
            <Label htmlFor="order-notes">Notes for the kitchen (optional)</Label>
            <Textarea
              id="order-notes"
              value={notes}
              maxLength={1000}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. extra napkins"
            />
          </div>

          <dl className="space-y-1 border-t pt-4">
            <div className="flex justify-between text-slate-600">
              <dt>Pickup</dt>
              <dd>Lowry late-night counter</dd>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {placeOrder.isError && (
            <p role="alert" className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
              {getErrorMessage(placeOrder.error, "We couldn't place your order.")}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={placeOrder.isPending}>
            {placeOrder.isPending && <Spinner />}
            {paymentMethod === "card" ? "Pay and place order" : "Place order"} ·{" "}
            {formatPrice(total)}
          </Button>
          <Button variant="ghost" className="w-full" asChild>
            <Link to="/menu">Keep browsing</Link>
          </Button>
        </form>
      </div>
    </div>
  );
}
