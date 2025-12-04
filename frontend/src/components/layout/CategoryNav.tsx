import { Button } from "@/components/ui/button";
import "@/css/CategoryNav.css";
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
    <nav className="category-navbar">
      <div className="category-container">
        <div className="category-buttons">
          {/* All Category */}
          <Button
            onClick={() => onCategoryChange("all")}
            variant={activeCategory === "all" ? "default" : "outline"}
            className={`category-btn ${activeCategory === "all" ? "active" : ""}`}
          >
            All Items
          </Button>

          {/* Category Buttons */}
          {categories.map((category) => (
            <Button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              variant={activeCategory === category.id ? "default" : "outline"}
              className={`category-btn ${activeCategory === category.id ? "active" : ""}`}
            >
              {category.displayName}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
