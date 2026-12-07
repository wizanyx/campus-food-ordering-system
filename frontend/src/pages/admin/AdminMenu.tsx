import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import MenuItemFormDialog from "@/components/features/admin/MenuItemFormDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useDeleteMenuItem, useToggleMenuItem } from "@/hooks/useAdmin";
import { useCategories, useMenuItems } from "@/hooks/useMenu";
import { getErrorMessage } from "@/lib/errors";
import { formatPrice } from "@/lib/format";
import { toast } from "@/stores/toastStore";
import type { MenuItem } from "@/types/api";

export default function AdminMenu() {
  const items = useMenuItems(false);
  const categories = useCategories(true);
  const toggle = useToggleMenuItem();
  const remove = useDeleteMenuItem();
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);

  if (items.isLoading || categories.isLoading) return <LoadingState label="Loading menu…" />;
  if (items.error || categories.error) {
    return (
      <ErrorState
        title="We couldn't load the menu"
        error={items.error ?? categories.error}
        onRetry={() => void items.refetch()}
      />
    );
  }

  const categoryName = new Map(categories.data?.map((c) => [c.id, c.name]));

  const handleDelete = (item: MenuItem) => {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    remove.mutate(item.id, {
      onSuccess: () => toast.success(`Deleted ${item.name}`),
      onError: (err) => toast.error(`Couldn't delete ${item.name}`, getErrorMessage(err)),
    });
  };

  return (
    <section aria-labelledby="menu-items-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="menu-items-heading" className="text-lg font-semibold">
          Menu items ({items.data?.length ?? 0})
        </h2>
        <Button onClick={() => setEditing("new")} disabled={!categories.data?.length}>
          <Plus aria-hidden="true" />
          Add item
        </Button>
      </div>

      {items.data?.length === 0 ? (
        <EmptyState icon="🍽️" title="No menu items yet" description="Add your first item." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">All menu items, including unavailable ones</caption>
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Item
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Price
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Available
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.data?.map((item) => (
                <tr key={item.id} className={item.is_available ? "" : "bg-slate-50 text-slate-600"}>
                  <th scope="row" className="px-4 py-3 font-medium text-slate-900">
                    {item.name}
                    {item.customization_groups.length > 0 && (
                      <span className="block text-xs font-normal text-slate-600">
                        {item.customization_groups.map((g) => g.name).join(", ")}
                      </span>
                    )}
                  </th>
                  <td className="px-4 py-3">{categoryName.get(item.category_id)}</td>
                  <td className="px-4 py-3">{formatPrice(item.base_price)}</td>
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={item.is_available}
                      aria-label={`${item.name} available`}
                      onCheckedChange={(v) =>
                        toggle.mutate(
                          { id: item.id, is_available: v === true },
                          { onError: (err) => toast.error("Update failed", getErrorMessage(err)) },
                        )
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditing(item)}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="hover:text-destructive"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && categories.data && (
        <MenuItemFormDialog
          item={editing === "new" ? undefined : editing}
          categories={categories.data}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
