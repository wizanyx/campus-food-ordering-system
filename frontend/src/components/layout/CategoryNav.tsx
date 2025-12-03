import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/menu.types";

interface CategoryNavProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function CategoryNav({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryNavProps) {
  return (
    <div className="sticky top-16 z-40 border-b bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto py-3">
          {/* All Category */}
          <Button
            onClick={() => onCategoryChange("all")}
            variant={activeCategory === "all" ? "default" : "outline"}
            className={cn(
              "whitespace-nowrap",
              activeCategory === "all" &&
                "bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700",
            )}
          >
            All Items
          </Button>

          {/* Category Buttons */}
          {categories.map((category) => (
            <Button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              variant={activeCategory === category.id ? "default" : "outline"}
              className={cn(
                "whitespace-nowrap",
                activeCategory === category.id &&
                  "bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700",
              )}
            >
              {category.displayName}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
