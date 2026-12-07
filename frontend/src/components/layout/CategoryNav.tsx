import { cn } from "@/lib/utils";
import type { Category } from "@/types/api";

interface CategoryNavProps {
  categories: Category[];
  activeCategory: number | "all";
  onCategoryChange: (categoryId: number | "all") => void;
}

/** Category filter: a group of toggle buttons (aria-pressed) that wraps on small screens. */
export default function CategoryNav({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryNavProps) {
  const options: { id: number | "all"; name: string }[] = [
    { id: "all", name: "All items" },
    ...categories,
  ];

  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map(({ id, name }) => {
        const active = activeCategory === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onCategoryChange(id)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              "focus-visible:ring-ring/60 focus-visible:ring-[3px] focus-visible:outline-none",
              active
                ? "border-orange-700 bg-orange-700 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-orange-400 hover:bg-orange-50",
            )}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
