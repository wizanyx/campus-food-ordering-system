import { NavLink, Outlet } from "react-router-dom";

import PageHeader from "@/components/layout/PageHeader";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/admin/menu", label: "Menu items" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/users", label: "Users" },
];

export default function AdminLayout() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Admin" description="Manage the menu and who can use LastBite." />
      <nav aria-label="Admin sections" className="mb-6 border-b border-slate-200">
        <ul className="-mb-px flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    "focus-visible:ring-ring/60 inline-block border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap focus-visible:ring-[3px] focus-visible:outline-none",
                    isActive
                      ? "border-orange-700 text-orange-900"
                      : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )
                }
              >
                {tab.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Outlet />
    </div>
  );
}
