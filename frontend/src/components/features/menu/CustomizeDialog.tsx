import { Minus, Plus } from "lucide-react";
import { useState } from "react";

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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import "@/css/CustomizeDialog.css";
import { useCartStore } from "@/stores/cartStore";
import type { CartItemCustomization } from "@/types/cart.types";
import type { MenuItem } from "@/types/menu.types";

interface CustomizeDialogProps {
  item: MenuItem;
  onClose: () => void;
}

export default function CustomizeDialog({ item, onClose }: CustomizeDialogProps) {
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const addItem = useCartStore((state) => state.addItem);

  const handleSelection = (optionId: string, choiceId: string, isRadio: boolean) => {
    setSelections((prev) => {
      if (isRadio) {
        return { ...prev, [optionId]: [choiceId] };
      } else {
        const current = prev[optionId] || [];
        if (current.includes(choiceId)) {
          return { ...prev, [optionId]: current.filter((id) => id !== choiceId) };
        } else {
          return { ...prev, [optionId]: [...current, choiceId] };
        }
      }
    });
  };

  const isSelected = (optionId: string, choiceId: string) => {
    return selections[optionId]?.includes(choiceId) || false;
  };

  const calculateTotalPrice = () => {
    let additionalCost = 0;
    item.options.forEach((option) => {
      const selectedChoices = selections[option.id] || [];
      selectedChoices.forEach((choiceId) => {
        const choice = option.choices.find((c) => c.id === choiceId);
        if (choice?.price) {
          additionalCost += choice.price;
        }
      });
    });
    return (item.price + additionalCost) * quantity;
  };

  const handleAddToCart = () => {
    // Validate required options
    const missingRequired = item.options.filter(
      (opt) => opt.required && (!selections[opt.id] || selections[opt.id].length === 0),
    );

    if (missingRequired.length > 0) {
      alert(`Please select: ${missingRequired.map((o) => o.name).join(", ")}`);
      return;
    }

    // Build customizations
    const customizations: CartItemCustomization[] = [];
    item.options.forEach((option) => {
      const selectedChoices = selections[option.id] || [];
      selectedChoices.forEach((choiceId) => {
        const choice = option.choices.find((c) => c.id === choiceId);
        if (choice) {
          customizations.push({
            optionId: option.id,
            optionName: option.name,
            choiceId: choice.id,
            choiceLabel: choice.label,
            additionalPrice: choice.price || 0,
          });
        }
      });
    });

    addItem({
      menuItemId: item.id,
      name: item.name,
      basePrice: item.price,
      quantity,
      customizations,
      totalPrice: calculateTotalPrice(),
    });

    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose} modal>
      <DialogContent
        className="dialog-content fixed top-[10%] left-[10%] max-h-[90vh] max-w-2xl translate-x-[-10%] translate-y-[-10%]"
        style={{
          position: "fixed",
          top: "20%",
          left: "20%",
          transform: "translate(-20%, -20%)",
          margin: 0,
          zIndex: 99999,
        }}
      >
        <DialogHeader className="dialog-header">
          <DialogTitle className="dialog-title text-2xl">{item.name}</DialogTitle>
          <DialogDescription className="dialog-description">
            {item.description}
            <span className="dialog-price mt-2 block text-xl font-bold text-orange-600">
              ${item.price.toFixed(2)}
            </span>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="scroll-area max-h-[50vh] pr-4">
          <div className="options-container space-y-6">
            {item.options.map((option) => (
              <div key={option.id} className="option-group">
                <Label className="option-label text-base font-semibold">
                  {option.name}
                  {option.required && (
                    <span className="option-required text-destructive ml-1">*</span>
                  )}
                </Label>

                <div className="mt-3 space-y-2">
                  {option.type === "radio" ? (
                    <RadioGroup
                      className="radio-group"
                      value={selections[option.id]?.[0] || ""}
                      onValueChange={(value) => handleSelection(option.id, value, true)}
                    >
                      {option.choices.map((choice) => (
                        <div
                          key={choice.id}
                          className="choice-item hover:bg-muted flex items-center justify-between rounded-lg p-3"
                        >
                          <div className="choice-left flex items-center space-x-2">
                            <RadioGroupItem
                              className="radio-item"
                              value={choice.id}
                              id={`${option.id}-${choice.id}`}
                            />
                            <Label
                              htmlFor={`${option.id}-${choice.id}`}
                              className="choice-label cursor-pointer"
                            >
                              {choice.label}
                            </Label>
                          </div>
                          {choice.price && (
                            <span className="choice-price text-muted-foreground font-medium">
                              +${choice.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div className="space-y-2">
                      {option.choices.map((choice) => (
                        <div
                          key={choice.id}
                          className="choice-item hover:bg-muted flex items-center justify-between rounded-lg p-3"
                        >
                          <div className="choice-left flex items-center space-x-2">
                            <Checkbox
                              className="checkbox"
                              id={`${option.id}-${choice.id}`}
                              checked={isSelected(option.id, choice.id)}
                              onCheckedChange={() => handleSelection(option.id, choice.id, false)}
                            />
                            <Label
                              htmlFor={`${option.id}-${choice.id}`}
                              className="choice-label cursor-pointer"
                            >
                              {choice.label}
                            </Label>
                          </div>
                          {choice.price && (
                            <span className="choice-price text-muted-foreground font-medium">
                              +${choice.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator className="separator mt-4" />
              </div>
            ))}

            {/* Quantity */}
            <div className="quantity-section flex items-center justify-between pt-2">
              <Label className="option-label text-base font-semibold">Quantity</Label>
              <div className="quantity-controls flex items-center gap-3">
                <Button
                  className="quantity-button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="quantity-value min-w-8 text-center text-xl font-bold">
                  {quantity}
                </span>
                <Button
                  className="quantity-button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="dialog-footer">
          <Button
            onClick={handleAddToCart}
            className="add-to-cart-btn w-full bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
            size="lg"
          >
            Add to Cart - ${calculateTotalPrice().toFixed(2)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
