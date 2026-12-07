import { Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState, LoadingState, Spinner } from "@/components/ui/states";
import { useDeleteCategory, useSaveCategory } from "@/hooks/useAdmin";
import { useCategories } from "@/hooks/useMenu";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "@/stores/toastStore";
import type { Category } from "@/types/api";

export default function AdminCategories() {
  const categories = useCategories(true);
  const save = useSaveCategory();
  const remove = useDeleteCategory();
  const [name, setName] = useState("");

  if (categories.isLoading) return <LoadingState label="Loading categories…" />;
  if (categories.error) {
    return <ErrorState error={categories.error} onRetry={() => void categories.refetch()} />;
  }

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    const nextOrder = Math.max(-1, ...(categories.data ?? []).map((c) => c.display_order)) + 1;
    save.mutate(
      { name: name.trim(), display_order: nextOrder, is_active: true },
      {
        onSuccess: () => {
          toast.success(`Added ${name.trim()}`);
          setName("");
        },
      },
    );
  };

  const handleDelete = (category: Category) => {
    if (!window.confirm(`Delete ${category.name} and every item in it?`)) return;
    remove.mutate(category.id, {
      onError: (err) => toast.error(`Couldn't delete ${category.name}`, getErrorMessage(err)),
    });
  };

  return (
    <section aria-labelledby="categories-heading" className="space-y-6">
      <h2 id="categories-heading" className="text-lg font-semibold">
        Categories
      </h2>

      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
        <div className="grid flex-1 gap-1.5">
          <Label htmlFor="new-category">New category</Label>
          <Input
            id="new-category"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Breakfast"
            maxLength={100}
            className="bg-white"
          />
        </div>
        <Button type="submit" disabled={!name.trim() || save.isPending}>
          {save.isPending && <Spinner />}
          Add category
        </Button>
      </form>
      {save.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getErrorMessage(save.error)}
        </p>
      )}

      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
        {categories.data?.map((category) => (
          <li key={category.id} className="flex items-center gap-4 px-4 py-3">
            <span className="flex-1 font-medium">{category.name}</span>
            <div className="flex items-center gap-2">
              <Checkbox
                id={`category-visible-${category.id}`}
                checked={category.is_active}
                onCheckedChange={(v) => save.mutate({ id: category.id, is_active: v === true })}
              />
              <Label htmlFor={`category-visible-${category.id}`} className="font-normal">
                Visible on menu
              </Label>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => handleDelete(category)}
              aria-label={`Delete ${category.name}`}
              className="hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
