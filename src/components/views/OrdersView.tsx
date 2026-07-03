"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { SolariPanel, GrooveDivider, FlapButton, FlapText, LoadingFlaps } from "@/components/solari";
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
      <div className="space-y-6">
        <GrooveDivider label="TRAVEL HISTORY" />
        <SolariPanel deep className="text-center py-12">
          <Lock className="size-10 text-amber-dim mx-auto mb-4" />
          <div className="text-xl text-amber-glow tracking-[0.15em] mb-2">
            <FlapText text="BOARDING PASS REQUIRED" stagger={0.04} />
          </div>
          <p className="text-amber-dim text-sm mb-6">Log in to view your travel history.</p>
          <FlapButton variant="primary" onClick={() => navigate("login")}>
            LOGIN
          </FlapButton>
        </SolariPanel>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <GrooveDivider label="TRAVEL HISTORY" />
        <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3">
          MY ORDERS
        </h1>
      </div>

      {loading ? (
        <div className="solari-panel-deep p-10 text-center">
          <LoadingFlaps text="RETRIEVING HISTORY" housed duration={1600} className="text-lg" />
        </div>
      ) : orders.length === 0 ? (
        <SolariPanel deep className="text-center py-12">
          <div className="text-amber-glow text-lg mb-2">NO TRIPS YET</div>
          <p className="text-amber-dim text-sm mb-6">You haven't placed any orders.</p>
          <FlapButton variant="primary" onClick={() => navigate("products")}>
            START SHOPPING
          </FlapButton>
        </SolariPanel>
      ) : (
        <div className="space-y-3">
          {orders.map((order, idx) => (
            <SolariPanel key={order.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="solari-flap inline-flex items-center justify-center w-10 h-10 text-sm text-amber-dim">
                    {String(orders.length - idx).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="text-[10px] text-amber-dim tracking-[0.25em]">
                      BOOKING REF
                    </div>
                    <div className="text-amber-glow tracking-wider">
                      {order.id.slice(-8).toUpperCase()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-amber-dim tracking-[0.25em]">STATUS</div>
                  <div className="text-green-400">● {order.status.toUpperCase()}</div>
                </div>
              </div>

              <GrooveDivider className="my-3" />

              <div className="space-y-1">
                {order.items.map((it, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-amber-glow">
                      {it.quantity} × {it.name}
                    </span>
                    <span className="text-amber-dim">${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <GrooveDivider className="my-3" />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[10px] text-amber-dim tracking-[0.2em]">
                  {new Date(order.createdAt).toLocaleString()}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg text-amber-bright text-amber-glow">
                    ${order.total.toFixed(2)}
                  </span>
                  <FlapButton
                    size="sm"
                    onClick={() => navigate("confirmation", { orderId: order.id })}
                  >
                    DETAILS <ChevronRight className="size-3.5" />
                  </FlapButton>
                </div>
              </div>
            </SolariPanel>
          ))}
        </div>
      )}
    </div>
  );
}
