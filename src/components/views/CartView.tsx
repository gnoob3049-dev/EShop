"use client";

import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { Minus, Plus, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";

export function CartView() {
  const { items, total, updateQuantity, removeItem, itemCount } = useCart();
  const { navigate } = useRouter();

  if (items.length === 0) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 lg:py-48">
        <div className="max-w-md mx-auto text-center">
          <ShoppingBag className="size-10 text-[var(--text-tertiary)] mx-auto mb-8" strokeWidth={1.25} />
          <SectionLabel className="block mb-5">Your bag</SectionLabel>
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)] mb-4">
            It&apos;s quiet in here
          </h1>
          <p className="text-[var(--text-secondary)] mb-10">
            No items in your bag yet. Explore the collection to find something worth keeping.
          </p>
          <PremiumButton size="lg" onClick={() => navigate("products")}>
            Shop the collection
            <ArrowRight className="size-4" />
          </PremiumButton>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-8">
        <div className="max-w-[1400px] mx-auto">
          <SectionLabel className="block mb-6">Your bag</SectionLabel>
          <div className="flex items-end justify-between">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)]">
              Shopping bag
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)]">
              <span className="text-[var(--ink)] tabular-nums">{itemCount}</span> {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
        </div>
      </section>

      <Divider />

      <section className="px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-20">
          {/* Items */}
          <div>
            <div className="flex flex-col divide-y divide-[var(--line)]">
              {items.map((item) => (
                <div key={item.productId} className="py-8 first:pt-0 flex gap-5 lg:gap-8">
                  <button
                    onClick={() => navigate("product", { productId: item.productId })}
                    className="shrink-0 w-24 h-28 lg:w-32 lg:h-36 product-stage"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="eyebrow-tight mb-1">{item.price.toFixed(2)} USD</p>
                        <h3 className="text-[16px] lg:text-[18px] font-medium text-[var(--ink)] leading-snug">
                          {item.name}
                        </h3>
                      </div>
                      <p className="text-[16px] text-[var(--ink)] tabular-nums shrink-0">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="size-8 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--ink)] transition-colors duration-300"
                          aria-label="Decrease"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-[14px] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= (item.stock || 99)}
                          className="size-8 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--ink)] transition-colors duration-300 disabled:opacity-30"
                          aria-label="Increase"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-[12px] text-[var(--text-tertiary)] hover:text-[var(--ink)] transition-colors tracking-wide"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate("products")}
              className="mt-10 text-[13px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="size-3.5" /> Continue shopping
            </button>
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-28 h-fit">
            <div className="border border-[var(--line)] rounded-[var(--radius-lg)] p-8 bg-white/70 backdrop-blur-xl gloss-panel">
              <SectionLabel className="block mb-6">Order summary</SectionLabel>
              <div className="space-y-3 text-[14px]">
                <Row label="Subtotal" value={`$${total.toFixed(2)}`} />
                <Row label="Shipping" value="Free" />
                <Row label="Tax" value="Calculated at checkout" />
              </div>
              <Divider className="my-6" />
              <div className="flex items-center justify-between mb-8">
                <span className="text-[15px] font-medium text-[var(--ink)]">Total</span>
                <span className="text-2xl text-[var(--ink)] tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>
              <PremiumButton
                variant="accent"
                size="lg"
                className="w-full"
                onClick={() => navigate("checkout")}
              >
                Checkout
                <ArrowRight className="size-4" />
              </PremiumButton>
              <p className="text-[11px] text-[var(--text-tertiary)] text-center mt-4 tracking-wide">
                Secure checkout · Free returns
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="text-[var(--ink)] tabular-nums">{value}</span>
    </div>
  );
}
