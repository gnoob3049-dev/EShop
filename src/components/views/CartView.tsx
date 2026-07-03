"use client";

import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { SolariPanel, GrooveDivider, FlapButton, FlapText, StatNumber } from "@/components/solari";
import { Minus, Plus, Trash2, ArrowRight, ArrowLeft, ShoppingBag } from "lucide-react";

export function CartView() {
  const { items, total, updateQuantity, removeItem, itemCount } = useCart();
  const { navigate } = useRouter();

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <GrooveDivider label="BAGGAGE CLAIM" />
        <SolariPanel deep className="text-center py-16">
          <ShoppingBag className="size-12 text-amber-dim mx-auto mb-4" />
          <div className="text-xl text-amber-glow tracking-[0.15em] mb-2">
            <FlapText text="BAGGAGE EMPTY" stagger={0.04} />
          </div>
          <p className="text-amber-dim text-sm mb-6">
            No items in your baggage. Browse the departure board to add some.
          </p>
          <FlapButton variant="primary" onClick={() => navigate("products")}>
            BROWSE DEPARTURES <ArrowRight className="size-4" />
          </FlapButton>
        </SolariPanel>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <GrooveDivider label="BAGGAGE CLAIM" />
          <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3">
            YOUR BAGGAGE
          </h1>
        </div>
        <div className="text-xs text-amber-dim tracking-[0.2em]">
          <span className="text-amber-glow">{itemCount}</span> ITEMS
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* items list */}
        <div className="space-y-3">
          {items.map((item) => (
            <SolariPanel key={item.productId} className="p-3">
              <div className="flex gap-3 sm:gap-4">
                {/* thumb */}
                <button
                  onClick={() => navigate("product", { productId: item.productId })}
                  className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 border border-[#2a2a2a] overflow-hidden bg-[#0e0e0e]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    style={{ filter: "brightness(0.85) sepia(0.15)" }}
                  />
                </button>

                {/* details */}
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm text-amber-glow tracking-wider leading-tight line-clamp-2">
                      {item.name}
                    </h3>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="solari-btn solari-btn-danger h-8 w-8 p-0 shrink-0"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="text-[10px] text-amber-dim tracking-[0.2em] mt-0.5">
                    ${item.price.toFixed(2)} / UNIT
                  </div>

                  <div className="flex items-end justify-between mt-auto pt-2">
                    {/* qty controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="solari-btn h-8 w-8 p-0"
                        aria-label="Decrease"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="solari-flap inline-flex items-center justify-center w-10 h-8 text-amber-glow">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= (item.stock || 99)}
                        className="solari-btn h-8 w-8 p-0 disabled:opacity-30"
                        aria-label="Increase"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-[9px] text-amber-dim tracking-[0.2em]">LINE TOTAL</div>
                      <div className="text-lg text-amber-bright text-amber-glow">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SolariPanel>
          ))}

          <FlapButton variant="ghost" onClick={() => navigate("products")}>
            <ArrowLeft className="size-4" /> CONTINUE BROWSING
          </FlapButton>
        </div>

        {/* summary */}
        <div className="lg:sticky lg:top-32 h-fit">
          <SolariPanel deep title="FARE SUMMARY">
            <div className="space-y-3 text-sm">
              <Row label="ITEMS" value={`${itemCount}`} />
              <Row
                label="SUBTOTAL"
                value={`$${total.toFixed(2)}`}
                highlight
              />
              <Row label="TAX & FEES" value="$0.00" />
              <GrooveDivider className="my-3" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-dim tracking-[0.25em]">TOTAL FARE</span>
                <span className="text-2xl text-amber-bright text-amber-glow">
                  ${total.toFixed(2)}
                </span>
              </div>

              <FlapButton
                variant="primary"
                size="lg"
                className="w-full mt-2"
                onClick={() => navigate("checkout")}
              >
                PROCEED TO CHECKOUT <ArrowRight className="size-4" />
              </FlapButton>
              <div className="text-[10px] text-amber-dim text-center tracking-[0.2em]">
                <span className="solari-blink text-green-400">●</span> SECURE TERMINAL
              </div>
            </div>
          </SolariPanel>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-amber-dim tracking-[0.2em]">{label}</span>
      <span
        className={
          highlight
            ? "text-amber-glow text-base"
            : "text-amber-dim"
        }
      >
        {value}
      </span>
    </div>
  );
}
