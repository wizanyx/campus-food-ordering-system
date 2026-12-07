import { Clock, Search } from "lucide-react";
import { useMemo, useState } from "react";

import MenuItem from "@/components/features/menu/MenuItem";
import CategoryNav from "@/components/layout/CategoryNav";
import PageHeader from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useCategories, useMenuItems, useOperatingHours } from "@/hooks/useMenu";
import type { OperatingHours } from "@/types/api";

function formatClock(value: string): string {
  const [h, m] = value.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function TonightHours({ hours }: { hours: OperatingHours[] | undefined }) {
  // API uses 0 = Monday; JS getDay() uses 0 = Sunday
  const today = (new Date().getDay() + 6) % 7;
  const slot = hours?.find((h) => h.day_of_week === today);
  if (!slot) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Clock aria-hidden="true" className="size-4" />
      Tonight: {formatClock(slot.open_time)} – {formatClock(slot.close_time)}
    </span>
  );
}

function MenuSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading menu"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white">
          <Skeleton className="h-32 rounded-b-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Menu() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const items = useMenuItems();
  const categories = useCategories();
  const hours = useOperatingHours();

  const sections = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return (categories.data ?? [])
      .filter((c) => activeCategory === "all" || c.id === activeCategory)
      .map((category) => ({
        category,
        items: (items.data ?? []).filter(
          (item) =>
            item.category_id === category.id &&
            (!term ||
              item.name.toLowerCase().includes(term) ||
              item.description?.toLowerCase().includes(term)),
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [items.data, categories.data, activeCategory, searchTerm]);

  const resultCount = sections.reduce((n, s) => n + s.items.length, 0);
  const isLoading = items.isLoading || categories.isLoading;
  const error = items.error ?? categories.error;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Tonight's menu"
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Order ahead and pick up at the Lowry counter.</span>
            <TonightHours hours={hours.data} />
          </span>
        }
      />

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {categories.data && (
          <CategoryNav
            categories={categories.data}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        )}
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="menu-search" className="sr-only">
            Search the menu
          </label>
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500"
          />
          <Input
            id="menu-search"
            type="search"
            placeholder="Search for food…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white pl-9"
          />
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {!isLoading && !error && `${resultCount} item${resultCount === 1 ? "" : "s"} shown`}
      </p>

      {isLoading ? (
        <MenuSkeleton />
      ) : error ? (
        <ErrorState
          title="We couldn't load the menu"
          error={error}
          onRetry={() => {
            void items.refetch();
            void categories.refetch();
          }}
        />
      ) : sections.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No items found"
          description={
            searchTerm ? `Nothing matches “${searchTerm}”.` : "Nothing is on the menu right now."
          }
        />
      ) : (
        <div className="space-y-10">
          {sections.map(({ category, items: sectionItems }) => (
            <section key={category.id} aria-labelledby={`category-${category.id}`}>
              <h2
                id={`category-${category.id}`}
                className="mb-4 text-xl font-semibold text-slate-900"
              >
                {category.name}
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sectionItems.map((item) => (
                  <MenuItem key={item.id} item={item} categoryName={category.name} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
