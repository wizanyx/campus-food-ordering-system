import { Minus, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CartItem as CartItemType } from "@/types/cart.types";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <Card className="transition-shadow hover:shadow-lg">
      <CardContent className="p-6">
        {/* Item Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1">
            <h3 className="mb-1 text-xl font-bold">{item.name}</h3>
            <p className="text-lg font-semibold text-orange-600">${item.basePrice.toFixed(2)}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(item.id)}
            className="hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Customizations */}
        {item.customizations.length > 0 && (
          <div className="bg-muted mb-4 rounded-lg p-3">
            <p className="mb-2 text-sm font-semibold">Customizations:</p>
            <div className="flex flex-wrap gap-2">
              {item.customizations.map((custom, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {custom.choiceLabel}
                  {custom.additionalPrice > 0 && ` +$${custom.additionalPrice.toFixed(2)}`}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Quantity and Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="min-w-8 text-center font-bold">{item.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-sm">Total</p>
            <p className="text-2xl font-bold">${item.totalPrice.toFixed(2)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
