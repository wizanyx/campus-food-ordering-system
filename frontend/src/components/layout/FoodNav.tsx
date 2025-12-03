import { Link } from "react-router-dom";

export default function FoodNav() {
  const categories = [
    { name: "Pizza", to: "/category/pizza", gradient: "from-red-500 to-red-600" },
    { name: "Sandwich", to: "/category/sandwich", gradient: "from-orange-500 to-orange-600" },
    { name: "Salad", to: "/category/salad", gradient: "from-green-500 to-green-600" },
    { name: "Sides & Extras", to: "/category/sides", gradient: "from-purple-500 to-purple-600" },
  ];

  return (
    <nav className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4 py-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={category.to}
              className={`bg-gradient-to-r px-6 py-2.5 ${category.gradient} rounded-lg font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
