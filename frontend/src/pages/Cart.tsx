import { ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import CartItem from "@/components/features/cart/CartItem";
import NavBar from "@/components/layout/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/stores/cartStore";

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();

  const handlePayment = () => {
    alert("Payment processing... (dummy button)");
  };

  if (items.length === 0) {
    return (
      <>
        <NavBar />
        <div className="bg-background flex min-h-screen items-center justify-center p-4">
          <div className="text-center">
            <ShoppingBag className="text-muted-foreground mx-auto mb-6 h-24 w-24" />
            <h1 className="mb-4 text-4xl font-bold">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8 text-lg">
              Add some delicious items to get started!
            </p>
            <Button
              asChild
              size="lg"
              className="bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
            >
              <Link to="/menu">Browse Menu</Link>
            </Button>
          </div>
        </div>
      </>
    );
  }

  const subtotal = getTotalPrice();
  const tax = subtotal * 0.08;
  const deliveryFee = 3.99;
  const total = subtotal + tax + deliveryFee;

  return (
    <>
      <NavBar />
      <div className="bg-background min-h-screen py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="mb-2 text-4xl font-bold">Your Cart</h1>
              <p className="text-muted-foreground">
                {items.length} item{items.length !== 1 ? "s" : ""} in cart
              </p>
            </div>
            <Button variant="destructive" onClick={clearCart}>
              <Trash2 className="mr-2 h-4 w-4" />
              Clear Cart
            </Button>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-2xl">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-muted-foreground flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="text-muted-foreground flex justify-between">
                      <span>Tax (8%)</span>
                      <span className="font-semibold">${tax.toFixed(2)}</span>
                    </div>
                    <div className="text-muted-foreground flex justify-between">
                      <span>Delivery Fee</span>
                      <span className="font-semibold">${deliveryFee.toFixed(2)}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold">Total</span>
                    <span className="text-2xl font-bold text-orange-600">${total.toFixed(2)}</span>
                  </div>

                  <Button
                    onClick={handlePayment}
                    className="w-full bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                    size="lg"
                  >
                    Proceed to Payment
                  </Button>

                  <Button variant="ghost" className="w-full" asChild>
                    <Link to="/menu">← Continue Shopping</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
