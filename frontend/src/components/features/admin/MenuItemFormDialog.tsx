import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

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
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/states";
import { Textarea } from "@/components/ui/textarea";
import { useSaveMenuItem } from "@/hooks/useAdmin";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "@/stores/toastStore";
import type { Category, MenuItem } from "@/types/api";

const itemSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(200),
  description: z.string().trim().max(1000),
  base_price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price like 7.50.")
    .refine((v) => Number(v) > 0, "Price must be more than $0."),
  category_id: z.coerce.number<string>().int().positive("Choose a category."),
  is_available: z.boolean(),
});
type ItemInput = z.input<typeof itemSchema>;
type ItemValues = z.output<typeof itemSchema>;

interface Props {
  item?: MenuItem;
  categories: Category[];
  onClose: () => void;
}

export default function MenuItemFormDialog({ item, categories, onClose }: Props) {
  const save = useSaveMenuItem();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ItemInput, unknown, ItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      base_price: item ? Number(item.base_price).toFixed(2) : "",
      category_id: String(item?.category_id ?? categories[0]?.id ?? ""),
      is_available: item?.is_available ?? true,
    },
  });

  const onSubmit = (values: ItemValues) =>
    save.mutate(
      { ...values, description: values.description || null, id: item?.id },
      {
        onSuccess: () => {
          toast.success(item ? `Saved ${values.name}` : `Added ${values.name}`);
          onClose();
        },
      },
    );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? `Edit ${item.name}` : "Add menu item"}</DialogTitle>
          <DialogDescription>Customization options are managed through the API.</DialogDescription>
        </DialogHeader>
        <form
          id="menu-item-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4"
        >
          <FormField id="item-name" label="Name" error={errors.name?.message}>
            {(aria) => <Input {...aria} {...register("name")} />}
          </FormField>
          <FormField id="item-description" label="Description" error={errors.description?.message}>
            {(aria) => <Textarea rows={3} {...aria} {...register("description")} />}
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="item-price" label="Price ($)" error={errors.base_price?.message}>
              {(aria) => <Input inputMode="decimal" {...aria} {...register("base_price")} />}
            </FormField>
            <FormField id="item-category" label="Category" error={errors.category_id?.message}>
              {(aria) => (
                <NativeSelect {...aria} {...register("category_id")}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>
          </div>
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="is_available"
              render={({ field }) => (
                <Checkbox
                  id="item-available"
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                />
              )}
            />
            <Label htmlFor="item-available" className="font-normal">
              Available to order
            </Label>
          </div>
          {save.isError && (
            <p role="alert" className="text-destructive text-sm">
              {getErrorMessage(save.error)}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="menu-item-form" disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {item ? "Save changes" : "Add item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
