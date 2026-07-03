"use client";

import { useEffect, useState } from "react";
import { useRouter, type View } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { FlapText } from "@/components/solari";
import { ShoppingBag, LogOut, User as UserIcon, Shield, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function LiveClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const update = () => {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      setNow(`${hh}:${mm}:${ss}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hidden sm:flex items-center gap-2 text-amber-dim text-xs tracking-[0.2em]">
      <Clock className="size-3.5" />
      <span className="solari-blink text-amber-glow">{now}</span>
      <span className="text-amber-dim/60">LOCAL</span>
    </div>
  );
}

export function Navbar() {
  const { view, navigate } = useRouter();
  const { itemCount } = useCart();
  const { user, isAdmin, logout } = useAuth();

  const navItems: { label: string; view: View }[] = [
    { label: "HOME", view: "home" },
    { label: "DEPARTURES", view: "products" },
    { label: "MY ORDERS", view: "orders" },
  ];

  const go = (v: View) => navigate(v);

  return (
    <header className="sticky top-0 z-40">
      <div className="solari-panel-deep border-b border-[#333]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* top strip */}
          <div className="flex items-center justify-between h-14">
            {/* logo */}
            <button
              onClick={() => go("home")}
              className="flex items-center gap-2 group"
              aria-label="ShopEasy home"
            >
              <span className="inline-flex items-center justify-center size-7 solari-flap text-amber-glow text-lg">
                S
              </span>
              <span className="text-base sm:text-lg tracking-[0.25em] text-amber-glow group-hover:text-amber-bright transition-colors">
                <FlapText text="SHOPEASY" duration={0.4} stagger={0.03} keyOnText={false} />
              </span>
              <span className="hidden md:inline text-[10px] text-amber-dim tracking-[0.3em] ml-2 border-l border-[#333] pl-3">
                DEPARTURE BOARD
              </span>
            </button>

            <LiveClock />

            {/* user actions */}
            <div className="flex items-center gap-2">
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-amber-dim tracking-widest">
                    <UserIcon className="size-3.5" />
                    <span className="text-amber-glow max-w-[8rem] truncate">{user.name}</span>
                  </span>
                  {isAdmin && (
                    <button
                      onClick={() => go("admin")}
                      className={cn(
                        "solari-btn h-8 px-2.5 text-[10px]",
                        view === "admin" && "text-amber-bright"
                      )}
                      title="Admin dashboard"
                    >
                      <Shield className="size-3.5" />
                      <span className="hidden sm:inline">ADMIN</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      go("home");
                    }}
                    className="solari-btn solari-btn-danger h-8 px-2.5 text-[10px]"
                    title="Log out"
                  >
                    <LogOut className="size-3.5" />
                    <span className="hidden sm:inline">EXIT</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => go("login")}
                    className={cn("solari-btn h-8 px-3 text-[10px]", view === "login" && "text-amber-bright")}
                  >
                    LOGIN
                  </button>
                  <button
                    onClick={() => go("register")}
                    className={cn(
                      "solari-btn solari-btn-primary h-8 px-3 text-[10px]",
                      view === "register" && "ring-1 ring-amber/40"
                    )}
                  >
                    BOARD
                  </button>
                </div>
              )}

              {/* cart */}
              <button
                onClick={() => go("cart")}
                className={cn(
                  "solari-btn h-8 px-3 text-[10px] relative",
                  view === "cart" && "text-amber-bright"
                )}
                aria-label={`Cart, ${itemCount} items`}
              >
                <ShoppingBag className="size-3.5" />
                <span className="hidden sm:inline">CART</span>
                {itemCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 ml-1 bg-amber text-[#1a1a1a] text-[10px] font-bold solari-flap">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* nav row */}
        <div className="solari-groove" />
        <nav className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto h-10">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => go(item.view)}
                className={cn(
                  "solari-btn border-transparent bg-transparent shadow-none h-8 px-3 text-[11px] whitespace-nowrap",
                  view === item.view
                    ? "text-amber-bright bg-[#2a2a2a]/60 border-[#333]"
                    : "text-amber-dim hover:text-amber-glow hover:bg-transparent"
                )}
              >
                {item.label}
              </button>
            ))}
            <div className="ml-auto hidden md:flex items-center gap-2 text-[10px] text-amber-dim tracking-[0.25em]">
              <span className="solari-blink text-green-400">●</span>
              <span>SYSTEM ONLINE</span>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
