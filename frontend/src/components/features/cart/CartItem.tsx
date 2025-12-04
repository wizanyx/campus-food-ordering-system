import { Minus, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CartItem as CartItemType } from "@/types/cart.types";
import "@/css/CartItem.css";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <Card className="cart-item-card transition-shadow hover:shadow-lg">
      <CardContent className="cart-item-content p-6">
        {/* Item Header */}
        <div className="item-header mb-4 flex items-start justify-between">
          <div className="item-info flex-1">
            <h3 className="item-name mb-1 text-xl font-bold">{item.name}</h3>
            <p className="item-base-price text-lg font-semibold text-orange-600">
              ${item.basePrice.toFixed(2)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(item.id)}
            className="remove-button hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Customizations */}
        {item.customizations.length > 0 && (
          <div className="customizations-section bg-muted mb-4 rounded-lg p-3">
            <p className="customizations-title mb-2 text-sm font-semibold">Customizations:</p>
            <div className="customizations-list flex flex-wrap gap-2">
              {item.customizations.map((custom, idx) => (
                <Badge key={idx} variant="secondary" className="customization-badge text-xs">
                  {custom.choiceLabel}
                  {custom.additionalPrice > 0 && ` +$${custom.additionalPrice.toFixed(2)}`}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Quantity and Price */}
        <div className="quantity-price-section flex items-center justify-between">
          <div className="quantity-controls-wrapper flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="quantity-btn h-8 w-8"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="quantity-display min-w-8 text-center font-bold">{item.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="quantity-btn h-8 w-8"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="total-price-wrapper text-right">
            <p className="total-label text-muted-foreground text-sm">Total</p>
            <p className="total-price text-2xl font-bold">${item.totalPrice.toFixed(2)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
