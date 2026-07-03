"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { Lock, ChevronRight } from "lucide-react";

export function OrdersView() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no user: stop loading
      setLoading(false);
      return;
    }
    api
      .getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <Lock className="size-9 text-[var(--text-tertiary)] mx-auto mb-8" strokeWidth={1.25} />
        <SectionLabel className="block mb-5">Your orders</SectionLabel>
        <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)] mb-4">
          Sign in to view your history
        </h1>
        <p className="text-[var(--text-secondary)] mb-10">
          Your past orders live here once you&apos;re signed in.
        </p>
        <PremiumButton variant="accent" onClick={() => navigate("login")}>
          Sign in
        </PremiumButton>
      </div>
    );
  }

  return (
    <div>
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-8">
        <div className="max-w-[1400px] mx-auto">
          <SectionLabel className="block mb-6">History</SectionLabel>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)]">
            Your orders
          </h1>
        </div>
      </section>

      <Divider />

      <section className="px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
        <div className="max-w-[1000px] mx-auto">
          {loading ? (
            <p className="text-[var(--text-secondary)]">Loading…</p>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-3xl text-[var(--ink)] mb-3">No orders yet</p>
              <p className="text-[var(--text-secondary)] mb-8">
                When you place an order, it&apos;ll appear here.
              </p>
              <PremiumButton variant="accent" onClick={() => navigate("products")}>
                Start shopping
              </PremiumButton>
            </div>
          ) : (
            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {orders.map((order, idx) => (
                <div
                  key={order.id}
                  className="py-7 flex flex-wrap items-center justify-between gap-4 group cursor-pointer"
                  onClick={() => navigate("confirmation", { orderId: order.id })}
                >
                  <div className="flex items-center gap-5">
                    <span className="eyebrow-tight tabular-nums">
                      {String(orders.length - idx).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[15px] font-medium text-[var(--ink)] tabular-nums">
                        {order.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-[12px] text-[var(--text-tertiary)] mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })} · {order.items.length} {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="tag-low">{order.status}</span>
                    <span className="text-[16px] text-[var(--ink)] tabular-nums">
                      ${order.total.toFixed(2)}
                    </span>
                    <ChevronRight className="size-4 text-[var(--text-tertiary)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
