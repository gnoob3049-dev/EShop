"use client";

import { useEffect, useState } from "react";
import { useRouter, type View } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { ShoppingBag, User, LogOut, Shield, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { view, navigate } = useRouter();
  const { itemCount } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (v: View) => {
    navigate(v);
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/75 backdrop-blur-2xl border-b border-[var(--line)] shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-18px_rgba(20,20,20,0.15)]"
          : "bg-white/40 backdrop-blur-md border-b border-transparent"
      )}
      style={{
        backgroundImage: scrolled
          ? "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.55) 100%)"
          : "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.25) 100%)",
      }}
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Left — nav links (desktop) */}
          <nav className="hidden lg:flex items-center gap-9">
            <NavLink active={view === "home"} onClick={() => go("home")}>
              Home
            </NavLink>
            <NavLink active={view === "products"} onClick={() => go("products")}>
              Shop
            </NavLink>
            <NavLink active={view === "orders"} onClick={() => go("orders")}>
              Orders
            </NavLink>
          </nav>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 -ml-2 text-[var(--ink)]"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          {/* Center — wordmark */}
          <button
            onClick={() => go("home")}
            className="font-display text-xl lg:text-2xl tracking-tight text-[var(--ink)] absolute left-1/2 -translate-x-1/2"
            aria-label="ShopEasy home"
          >
            ShopEasy
          </button>

          {/* Right — account + cart */}
          <div className="flex items-center gap-1 sm:gap-2">
            {user ? (
              <div className="flex items-center gap-1">
                {isAdmin && (
                  <button
                    onClick={() => go("admin")}
                    className="p-2.5 text-[var(--ink)] hover:bg-[var(--bg-warm)] rounded-full transition-colors duration-300"
                    aria-label="Admin"
                    title="Admin"
                  >
                    <Shield className="size-[18px]" />
                  </button>
                )}
                <button
                  onClick={() => {
                    logout();
                    go("home");
                  }}
                  className="p-2.5 text-[var(--ink)] hover:bg-[var(--bg-warm)] rounded-full transition-colors duration-300 hidden sm:inline-flex"
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogOut className="size-[18px]" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => go("login")}
                className="p-2.5 text-[var(--ink)] hover:bg-[var(--bg-warm)] rounded-full transition-colors duration-300"
                aria-label="Account"
                title="Sign in"
              >
                <User className="size-[18px]" />
              </button>
            )}

            {/* Cart */}
            <button
              onClick={() => go("cart")}
              className="relative p-2.5 text-[var(--ink)] hover:bg-[var(--bg-warm)] rounded-full transition-colors duration-300"
              aria-label={`Cart, ${itemCount} items`}
            >
              <ShoppingBag className="size-[18px]" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 bg-[var(--ink)] text-white text-[9px] font-semibold rounded-full">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--line)] bg-white/80 backdrop-blur-xl">
          <nav className="px-5 py-4 flex flex-col">
            {[
              { v: "home" as View, l: "Home" },
              { v: "products" as View, l: "Shop" },
              { v: "orders" as View, l: "Orders" },
              ...(isAdmin ? [{ v: "admin" as View, l: "Admin" }] : []),
            ].map((item) => (
              <button
                key={item.v}
                onClick={() => go(item.v)}
                className={cn(
                  "text-left py-3 text-base border-b border-[var(--line)] last:border-0 transition-colors",
                  view === item.v ? "text-[var(--ink)]" : "text-[var(--text-secondary)]"
                )}
              >
                {item.l}
              </button>
            ))}
            {user && (
              <button
                onClick={() => {
                  logout();
                  go("home");
                }}
                className="text-left py-3 text-base text-[var(--text-secondary)]"
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function NavLink({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "text-[13px] tracking-wide transition-colors duration-300 relative py-1",
        active ? "text-[var(--ink)]" : "text-[var(--text-secondary)] hover:text-[var(--ink)]"
      )}
    >
      {children}
      <span
        className={cn(
          "absolute -bottom-0.5 left-0 right-0 h-px bg-[var(--ink)] transition-transform duration-300 origin-left",
          active ? "scale-x-100" : "scale-x-0"
        )}
      />
    </button>
  );
}
