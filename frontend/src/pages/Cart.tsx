import { ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import CartItem from "@/components/features/cart/CartItem";
import NavBar from "@/components/layout/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import "../css/Cart.css";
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
        <div className="cart-empty-container">
          <div className="cart-empty-content">
            <ShoppingBag className="empty-cart-icon" />
            <h1 className="empty-cart-title">Your Cart is Empty</h1>
            <p className="empty-cart-description">Add some delicious items to get started!</p>
            <Button asChild size="lg" className="browse-menu-btn">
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
      <div className="cart-container">
        <div className="cart-wrapper">
          {/* Header */}
          <div className="cart-header">
            <div className="cart-header-info">
              <h1 className="cart-title">Your Cart</h1>
              <p className="cart-item-count">
                {items.length} item{items.length !== 1 ? "s" : ""} in cart
              </p>
            </div>
            <Button variant="destructive" onClick={clearCart} className="clear-cart-btn">
              <Trash2 className="clear-cart-icon" />
              Clear Cart
            </Button>
          </div>

          <div className="cart-content-grid">
            {/* Cart Items */}
            <div className="cart-items-section">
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
            <div className="order-summary-section">
              <Card className="order-summary-card">
                <CardHeader className="order-summary-header">
                  <CardTitle className="order-summary-title">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="order-summary-content">
                  <div className="summary-details">
                    <div className="summary-row">
                      <span className="summary-label">Subtotal</span>
                      <span className="summary-value">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Tax (8%)</span>
                      <span className="summary-value">${tax.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Delivery Fee</span>
                      <span className="summary-value">${deliveryFee.toFixed(2)}</span>
                    </div>
                  </div>

                  <Separator className="summary-separator" />

                  <div className="summary-total-row">
                    <span className="summary-total-label">Total</span>
                    <span className="summary-total-value">${total.toFixed(2)}</span>
                  </div>

                  <Button onClick={handlePayment} className="payment-btn" size="lg">
                    Proceed to Payment
                  </Button>

                  <Button variant="ghost" className="continue-shopping-btn" asChild>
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
