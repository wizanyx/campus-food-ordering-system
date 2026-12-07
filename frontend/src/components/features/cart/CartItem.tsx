import { Minus, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { lineTotal, unitPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { CartItem as CartItemType } from "@/types/cart.types";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{item.name}</h3>
          <p className="text-sm text-slate-600">{formatPrice(unitPrice(item))} each</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name} from cart`}
          className="hover:bg-destructive/10 hover:text-destructive text-slate-600"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>

      {item.customizations.length > 0 && (
        <ul aria-label="Customizations" className="mt-2 flex flex-wrap gap-1.5">
          {item.customizations.map((c) => (
            <li
              key={c.optionId}
              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700"
            >
              {c.optionName}
              {c.priceModifier > 0 && ` +${formatPrice(c.priceModifier)}`}
            </li>
          ))}
        </ul>
      )}
      {item.specialInstructions && (
        <p className="mt-2 text-sm text-slate-600 italic">“{item.specialInstructions}”</p>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div
          role="group"
          aria-label={`Quantity of ${item.name}`}
          className="flex items-center gap-2"
        >
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            aria-label={item.quantity === 1 ? `Remove ${item.name}` : "Decrease quantity"}
          >
            <Minus aria-hidden="true" />
          </Button>
          <output aria-live="polite" className="min-w-8 text-center font-bold">
            {item.quantity}
          </output>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
        <p className="text-lg font-bold text-slate-900">{formatPrice(lineTotal(item))}</p>
      </div>
    </li>
  );
}
