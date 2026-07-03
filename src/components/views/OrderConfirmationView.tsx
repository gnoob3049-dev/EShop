"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { Check, Package } from "lucide-react";

export function OrderConfirmationView() {
  const { params, navigate } = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMyOrders()
      .then((orders) => {
        const found = orders.find((o) => o.id === params.orderId) ?? orders[0] ?? null;
        setOrder(found);
      })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [params.orderId]);

  if (loading) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <p className="text-[var(--text-secondary)]">Confirming your order…</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero confirmation */}
      <section className="px-5 sm:px-8 lg:px-12 pt-20 lg:pt-32 pb-16 lg:pb-24">
        <div className="max-w-2xl mx-auto text-center">
          <div className="size-16 rounded-full bg-[var(--sage-soft)] flex items-center justify-center mx-auto mb-8 animate-fade-up">
            <Check className="size-7 text-[var(--sage-hover)]" strokeWidth={2} />
          </div>
          <SectionLabel className="block mb-6">Order confirmed</SectionLabel>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)] mb-6 leading-[1.02]">
            Thank you.
          </h1>
          <p className="text-[17px] text-[var(--text-secondary)] leading-relaxed mb-2">
            Your order has been received and is on its way.
          </p>
          {order && (
            <p className="text-[13px] text-[var(--text-tertiary)] tracking-wide">
              Order ref · <span className="text-[var(--ink)] tabular-nums">{order.id.slice(-8).toUpperCase()}</span>
            </p>
          )}
        </div>
      </section>

      <Divider />

      {/* Manifest */}
      {order && (
        <section className="px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          <div className="max-w-2xl mx-auto">
            <SectionLabel className="block mb-8">Order details</SectionLabel>
            <div className="divide-y divide-[var(--line)]">
              {order.items.map((it, i) => (
                <div key={i} className="py-5 flex items-center justify-between">
                  <div>
                    <p className="text-[15px] text-[var(--ink)]">{it.name}</p>
                    <p className="text-[12px] text-[var(--text-tertiary)] mt-0.5">
                      Qty {it.quantity} · ${it.price.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-[15px] text-[var(--ink)] tabular-nums">
                    ${(it.price * it.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <Divider className="my-8" />

            <div className="grid grid-cols-2 gap-6 text-[13px] mb-8">
              <div>
                <p className="eyebrow-tight mb-1.5">Recipient</p>
                <p className="text-[var(--ink)]">{order.customerName}</p>
              </div>
              <div>
                <p className="eyebrow-tight mb-1.5">Status</p>
                <p className="text-[var(--sage-hover)] font-medium">{order.status}</p>
              </div>
              <div>
                <p className="eyebrow-tight mb-1.5">Destination</p>
                <p className="text-[var(--ink)]">{order.address}</p>
              </div>
              <div>
                <p className="eyebrow-tight mb-1.5">Contact</p>
                <p className="text-[var(--ink)]">{order.phone}</p>
              </div>
            </div>

            <Divider className="mb-8" />

            <div className="flex items-center justify-between">
              <span className="text-[15px] font-medium text-[var(--ink)]">Total paid</span>
              <span className="text-2xl text-[var(--ink)] tabular-nums">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="px-5 sm:px-8 lg:px-12 pb-24">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-3">
          <PremiumButton variant="accent" onClick={() => navigate("products")}>
            <Package className="size-4" /> Continue shopping
          </PremiumButton>
          <PremiumButton variant="outline" onClick={() => navigate("orders")}>
            View all orders
          </PremiumButton>
        </div>
      </section>
    </div>
  );
}
