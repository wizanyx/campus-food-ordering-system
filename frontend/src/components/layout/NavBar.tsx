import { Search, ShoppingCart, User } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "@/css/NavBar.css";
import { useCartStore } from "@/stores/cartStore";

interface NavBarProps {
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

export default function NavBar({
  searchTerm = "",
  onSearchChange,
  showSearch = false,
}: NavBarProps) {
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const cartItemCount = getTotalItems();

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        {/* Logo */}
        <Link to="/menu" className="logo-link">
          <div className="logo-img">
            <span className="text-2xl">🍕</span>
          </div>
          <span className="logo-text">LastBite</span>
        </Link>

        {/* Search */}
        {showSearch && onSearchChange && (
          <div className="search-container">
            <div className="search-wrapper">
              <Search className="search-icon" />
              <Input
                type="text"
                placeholder="Search for food..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="search-field"
              />
            </div>
          </div>
        )}

        {/* Right Side */}
        <div className="nav-right">
          {/* Cart Button */}
          <Button variant="ghost" size="icon" asChild className="cart-button">
            <Link to="/cart" className="cart-link">
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <Badge variant="destructive" className="cart-badge">
                  {cartItemCount}
                </Badge>
              )}
            </Link>
          </Button>

          {/* Profile Button */}
          <Button variant="ghost" size="icon" asChild className="profile-button">
            <Link to="/profile" className="profile-link dp">
              <User className="h-5 w-5 text-gray-600" />
            </Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
