import { Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/format";
import {
  isSingleChoice,
  minSelections,
  selectionPrice,
  validateSelections,
  type Selections,
} from "@/lib/menu";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "@/stores/toastStore";
import type { MenuItem } from "@/types/api";
import type { CartItemCustomization } from "@/types/cart.types";

interface CustomizeDialogProps {
  item: MenuItem;
  onClose: () => void;
}

export default function CustomizeDialog({ item, onClose }: CustomizeDialogProps) {
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState<Selections>({});
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<number, string>>({});
  const groupRefs = useRef<Record<number, HTMLFieldSetElement | null>>({});
  const addItem = useCartStore((s) => s.addItem);

  const groups = [...item.customization_groups].sort((a, b) => a.display_order - b.display_order);
  const unit = selectionPrice(item, selections);

  const update = (groupId: number, next: number[]) => {
    setSelections((prev) => ({ ...prev, [groupId]: next }));
    setErrors(({ [groupId]: _removed, ...rest }) => rest);
  };

  const toggle = (groupId: number, optionId: number, checked: boolean) => {
    const current = selections[groupId] ?? [];
    update(groupId, checked ? [...current, optionId] : current.filter((id) => id !== optionId));
  };

  const handleAdd = () => {
    const found = validateSelections(item, selections);
    setErrors(found);
    const firstInvalid = groups.find((g) => found[g.id]);
    if (firstInvalid) {
      // Move focus to the first problem so keyboard and screen reader users land on it
      groupRefs.current[firstInvalid.id]?.querySelector<HTMLElement>("button, input")?.focus();
      return;
    }

    const customizations: CartItemCustomization[] = groups.flatMap((group) =>
      group.options
        .filter((option) => selections[group.id]?.includes(option.id))
        .map((option) => ({
          groupId: group.id,
          groupName: group.name,
          optionId: option.id,
          optionName: option.name,
          priceModifier: Number(option.price_modifier),
        })),
    );

    addItem({
      menuItemId: item.id,
      name: item.name,
      basePrice: Number(item.base_price),
      quantity,
      customizations,
      specialInstructions: notes.trim() || undefined,
    });
    toast.success(`Added ${quantity} × ${item.name} to your cart`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b p-6 pb-4 text-left">
          <DialogTitle className="text-xl">{item.name}</DialogTitle>
          <DialogDescription>
            {item.description}{" "}
            <span className="font-semibold text-slate-900">{formatPrice(item.base_price)}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {groups.map((group) => {
            const error = errors[group.id];
            const errorId = `group-${group.id}-error`;
            const selected = selections[group.id] ?? [];
            const required = minSelections(group) > 0;
            return (
              <fieldset
                key={group.id}
                ref={(el) => {
                  groupRefs.current[group.id] = el;
                }}
                aria-describedby={error ? errorId : undefined}
                className="space-y-2"
              >
                <legend className="flex w-full items-center justify-between font-semibold text-slate-900">
                  {group.name}
                  <span
                    className={
                      required
                        ? "rounded bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-900"
                        : "text-xs font-normal text-slate-600"
                    }
                  >
                    {required
                      ? "Required"
                      : `Optional${group.max_selections > 1 ? `, up to ${group.max_selections}` : ""}`}
                  </span>
                </legend>
                {error && (
                  <p id={errorId} role="alert" className="text-destructive text-sm">
                    {error}
                  </p>
                )}

                {isSingleChoice(group) ? (
                  <RadioGroup
                    aria-label={group.name}
                    aria-invalid={Boolean(error)}
                    value={selected[0]?.toString() ?? ""}
                    onValueChange={(value) => update(group.id, [Number(value)])}
                    className="gap-1"
                  >
                    {group.options.map((option) => (
                      <OptionRow
                        key={option.id}
                        htmlFor={`option-${option.id}`}
                        label={option.name}
                        price={Number(option.price_modifier)}
                      >
                        <RadioGroupItem value={option.id.toString()} id={`option-${option.id}`} />
                      </OptionRow>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="space-y-1">
                    {group.options.map((option) => {
                      const checked = selected.includes(option.id);
                      const atLimit = !checked && selected.length >= group.max_selections;
                      return (
                        <OptionRow
                          key={option.id}
                          htmlFor={`option-${option.id}`}
                          label={option.name}
                          price={Number(option.price_modifier)}
                        >
                          <Checkbox
                            id={`option-${option.id}`}
                            checked={checked}
                            disabled={atLimit}
                            onCheckedChange={(value) => toggle(group.id, option.id, value === true)}
                          />
                        </OptionRow>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            );
          })}

          <div className="grid gap-1.5">
            <Label htmlFor={`notes-${item.id}`}>Special instructions (optional)</Label>
            <Textarea
              id={`notes-${item.id}`}
              value={notes}
              maxLength={500}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, sauce on the side…"
            />
          </div>

          <div className="flex items-center justify-between">
            <span id={`qty-label-${item.id}`} className="font-semibold">
              Quantity
            </span>
            <div
              role="group"
              aria-labelledby={`qty-label-${item.id}`}
              className="flex items-center gap-3"
            >
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus aria-hidden="true" />
              </Button>
              <output aria-live="polite" className="min-w-8 text-center text-lg font-bold">
                {quantity}
              </output>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t p-4">
          <Button onClick={handleAdd} size="lg" className="w-full">
            Add to cart · {formatPrice(unit * quantity)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OptionRow({
  htmlFor,
  label,
  price,
  children,
}: {
  htmlFor: string;
  label: string;
  price: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-slate-50">
      <div className="flex items-center gap-3">
        {children}
        <Label htmlFor={htmlFor} className="cursor-pointer font-normal">
          {label}
        </Label>
      </div>
      {price > 0 && <span className="text-sm text-slate-600">+{formatPrice(price)}</span>}
    </div>
  );
}
