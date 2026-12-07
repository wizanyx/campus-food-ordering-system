import { formatPrice } from "@/lib/format";
import type { OrderItem } from "@/types/api";

export default function OrderItemsList({
  items,
  showPrices = true,
}: {
  items: OrderItem[];
  showPrices?: boolean;
}) {
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between gap-4 py-2">
          <div>
            <p className="font-medium text-slate-900">
              <span className="font-bold">{item.quantity}×</span> {item.item_name}
            </p>
            {item.customizations.length > 0 && (
              <p className="text-sm text-slate-600">
                {item.customizations.map((c) => c.option_name).join(", ")}
              </p>
            )}
            {item.special_instructions && (
              <p className="text-sm text-slate-700 italic">“{item.special_instructions}”</p>
            )}
          </div>
          {showPrices && (
            <p className="whitespace-nowrap text-slate-900">
              {formatPrice(Number(item.price_at_time) * item.quantity)}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
