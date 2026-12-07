import { ClipboardList, LogOut, Settings, ShoppingCart, User, UtensilsCrossed } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { homePathFor, useLogout } from "@/hooks/useAuth";
import { cartCount } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useConnectionStore } from "@/stores/connectionStore";
import type { UserRole } from "@/types/api";

interface NavItem {
  to: string;
  label: string;
  icon: typeof User;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { to: "/menu", label: "Menu", icon: UtensilsCrossed, roles: ["student"] },
  { to: "/orders", label: "My orders", icon: ClipboardList, roles: ["student"] },
  { to: "/worker", label: "Order board", icon: ClipboardList, roles: ["worker", "admin"] },
  { to: "/admin", label: "Admin", icon: Settings, roles: ["admin"] },
];

function LiveIndicator() {
  const status = useConnectionStore((s) => s.status);
  const live = status === "open";
  return (
    <span
      className="hidden items-center gap-1.5 text-xs font-medium text-slate-600 sm:inline-flex"
      title={live ? "Order updates arrive in real time" : "Reconnecting to live updates…"}
    >
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", live ? "bg-emerald-500" : "bg-amber-500")}
      />
      {live ? "Live" : "Connecting…"}
    </span>
  );
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
    "focus-visible:ring-ring/60 focus-visible:ring-[3px] focus-visible:outline-none",
    isActive ? "bg-orange-100 text-orange-900" : "text-slate-700 hover:bg-slate-100",
  );

export default function NavBar() {
  const user = useAuthStore((s) => s.user);
  const count = useCartStore((s) => cartCount(s.items));
  const logout = useLogout();
  const navigate = useNavigate();

  if (!user) return null;
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          to={homePathFor(user)}
          className="focus-visible:ring-ring/60 flex items-center gap-2 rounded-md focus-visible:ring-[3px] focus-visible:outline-none"
        >
          <span aria-hidden="true" className="text-2xl">
            🍕
          </span>
          <span className="text-lg font-bold text-slate-900">LastBite</span>
        </Link>

        <nav aria-label="Main" className="ml-2 hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} className={linkClass}>
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LiveIndicator />
          {user.role === "student" && (
            <NavLink to="/cart" className={linkClass} aria-label={`Cart, ${count} items`}>
              <ShoppingCart aria-hidden="true" className="size-5" />
              <span
                aria-hidden="true"
                className={cn(
                  "min-w-5 rounded-full px-1.5 text-center text-xs font-bold",
                  count > 0 ? "bg-orange-700 text-white" : "bg-slate-200 text-slate-700",
                )}
              >
                {count}
              </span>
            </NavLink>
          )}
          <NavLink to="/profile" className={linkClass}>
            <User aria-hidden="true" className="size-5" />
            <span className="hidden lg:inline">{user.full_name}</span>
            <span className="sr-only lg:hidden">Profile</span>
          </NavLink>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-700">
            <LogOut aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
            <span className="sr-only sm:hidden">Sign out</span>
          </Button>
        </div>
      </div>

      {/* Mobile navigation */}
      {items.length > 0 && (
        <nav aria-label="Main" className="border-t border-slate-100 md:hidden">
          <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} className={linkClass}>
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
