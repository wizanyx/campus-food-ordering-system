import { Plus } from "lucide-react";
import { useState } from "react";

import CustomizeDialog from "@/components/features/menu/CustomizeDialog";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { categoryEmoji } from "@/lib/menu";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "@/stores/toastStore";
import type { MenuItem as MenuItemType } from "@/types/api";

interface MenuItemProps {
  item: MenuItemType;
  categoryName?: string;
}

export default function MenuItem({ item, categoryName }: MenuItemProps) {
  const [showDialog, setShowDialog] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const customizable = item.customization_groups.length > 0;

  const handleAdd = () => {
    if (customizable) {
      setShowDialog(true);
      return;
    }
    addItem({
      menuItemId: item.id,
      name: item.name,
      basePrice: Number(item.base_price),
      quantity: 1,
      customizations: [],
    });
    toast.success(`Added ${item.name} to your cart`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div
        aria-hidden="true"
        className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-100 via-amber-50 to-rose-100 text-6xl"
      >
        <span className="transition-transform duration-300 group-hover:scale-110">
          {categoryEmoji(categoryName)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg leading-tight font-semibold text-slate-900">{item.name}</h3>
          <p className="font-bold whitespace-nowrap text-orange-800">
            {formatPrice(item.base_price)}
          </p>
        </div>
        {item.description && <p className="text-sm text-slate-600">{item.description}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-xs text-slate-600">{customizable ? "Customizable" : " "}</span>
          <Button onClick={handleAdd} aria-label={`Add ${item.name} to cart`}>
            <Plus aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>
      {showDialog && <CustomizeDialog item={item} onClose={() => setShowDialog(false)} />}
    </article>
  );
}
