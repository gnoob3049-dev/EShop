"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { SolariPanel, GrooveDivider, FlapButton, FlapText, LoadingFlaps } from "@/components/solari";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";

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
      <div className="solari-panel-deep p-10 text-center">
        <LoadingFlaps text="CONFIRMING DEPARTURE" housed duration={1600} className="text-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GrooveDivider label="DEPARTURE CONFIRMED" />

      <SolariPanel deep glow className="text-center py-10">
        <div className="flex justify-center mb-4">
          <div className="solari-flap inline-flex items-center justify-center w-16 h-16 text-green-400">
            <CheckCircle2 className="size-9" />
          </div>
        </div>
        <h1 className="text-2xl sm:text-4xl text-amber-glow tracking-[0.15em] mb-2">
          <FlapText text="DEPARTURE CONFIRMED" stagger={0.04} duration={0.5} />
        </h1>
        <p className="text-amber-dim text-sm mb-2">
          Your order has been dispatched. Thank you for traveling with ShopEasy.
        </p>
        {order && (
          <div className="text-[10px] text-amber-dim tracking-[0.25em]">
            BOOKING REF · <span className="text-amber-glow">{order.id.slice(-8).toUpperCase()}</span>
          </div>
        )}
      </SolariPanel>

      {order && (
        <SolariPanel title="ORDER MANIFEST">
          <div className="space-y-2">
            {order.items.map((it, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-sm border-b border-[#2a2a2a] pb-2 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="solari-flap inline-flex items-center justify-center w-7 h-7 text-[10px] text-amber-dim">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="text-amber-glow">{it.name}</div>
                    <div className="text-[10px] text-amber-dim">
                      {it.quantity} × ${it.price.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="text-amber-bright">
                  ${(it.price * it.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <GrooveDivider className="my-4" />

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-[10px] text-amber-dim tracking-[0.25em] mb-1">PASSENGER</div>
              <div className="text-amber-glow">{order.customerName}</div>
            </div>
            <div>
              <div className="text-[10px] text-amber-dim tracking-[0.25em] mb-1">STATUS</div>
              <div className="text-green-400 solari-blink">● {order.status.toUpperCase()}</div>
            </div>
            <div>
              <div className="text-[10px] text-amber-dim tracking-[0.25em] mb-1">DESTINATION</div>
              <div className="text-amber-glow">{order.address}</div>
            </div>
            <div>
              <div className="text-[10px] text-amber-dim tracking-[0.25em] mb-1">CONTACT</div>
              <div className="text-amber-glow">{order.phone}</div>
            </div>
          </div>

          <GrooveDivider className="my-4" />

          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-dim tracking-[0.25em]">TOTAL FARE</span>
            <span className="text-2xl text-amber-bright text-amber-glow">
              ${order.total.toFixed(2)}
            </span>
          </div>
        </SolariPanel>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <FlapButton variant="primary" onClick={() => navigate("products")}>
          <Package className="size-4" /> BROWSE MORE
        </FlapButton>
        <FlapButton onClick={() => navigate("orders")}>
          MY ORDERS <ArrowRight className="size-4" />
        </FlapButton>
      </div>
    </div>
  );
}
