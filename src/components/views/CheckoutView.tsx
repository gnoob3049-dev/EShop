"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { ArrowLeft, Lock, Check } from "lucide-react";
import { toast } from "sonner";

export function CheckoutView() {
  const { items, total, itemCount, clearCart } = useCart();
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    address: "",
    phone: "",
  });
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0 && !submitting) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <p className="font-display text-4xl text-[var(--ink)] mb-4">Nothing to check out</p>
        <p className="text-[var(--text-secondary)] mb-8">Your bag is empty.</p>
        <PremiumButton onClick={() => navigate("products")}>Shop the collection</PremiumButton>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <Lock className="size-9 text-[var(--text-tertiary)] mx-auto mb-8" strokeWidth={1.25} />
        <SectionLabel className="block mb-5">Almost there</SectionLabel>
        <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)] mb-4">
          Sign in to complete your order
        </h1>
        <p className="text-[var(--text-secondary)] mb-10">
          Please sign in to proceed to checkout.
        </p>
        <div className="flex items-center justify-center gap-3">
          <PremiumButton variant="accent" onClick={() => navigate("login")}>
            Sign in
          </PremiumButton>
          <PremiumButton variant="outline" onClick={() => navigate("register")}>
            Create account
          </PremiumButton>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim() || !form.phone.trim()) {
      toast.error("All fields are required");
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.placeOrder({
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
        address: form.address.trim(),
        phone: form.phone.trim(),
        customerName: form.name.trim(),
      });
      clearCart();
      toast.success("Order placed");
      navigate("confirmation", { orderId: order.id });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-8">
        <div className="max-w-[1400px] mx-auto">
          <SectionLabel className="block mb-6">Checkout</SectionLabel>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)]">
            Almost yours
          </h1>
        </div>
      </section>

      <Divider />

      <form onSubmit={handleSubmit} className="px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-20">
          {/* Form */}
          <div>
            <SectionLabel className="block mb-8">Delivery details</SectionLabel>
            <div className="space-y-7 max-w-xl">
              <Field
                label="Full name"
                value={form.name}
                onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                placeholder="Jane Doe"
                required
              />
              <Field
                label="Delivery address"
                value={form.address}
                onChange={(v) => setForm((f) => ({ ...f, address: v }))}
                placeholder="123 Quiet Lane, Suite 4, Portland, OR 97201"
                required
                textarea
              />
              <Field
                label="Phone number"
                value={form.phone}
                onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                placeholder="+1 (555) 000 1234"
                required
                type="tel"
              />
            </div>

            <div className="mt-10 flex items-center gap-2 text-[12px] text-[var(--text-tertiary)]">
              <Lock className="size-3.5" />
              Signed in as <span className="text-[var(--text-secondary)]">{user.email}</span>. Your details are transmitted securely.
            </div>
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-28 h-fit">
            <div className="border border-[var(--line)] rounded-[var(--radius-lg)] p-8 bg-white/70 backdrop-blur-xl gloss-panel">
              <SectionLabel className="block mb-6">Order summary</SectionLabel>
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1 mb-6">
                {items.map((i) => (
                  <div key={i.productId} className="flex items-center gap-3">
                    <div className="w-12 h-14 shrink-0 product-stage">
                      <img src={i.imageUrl} alt={i.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-[var(--ink)] truncate">{i.name}</p>
                      <p className="text-[11px] text-[var(--text-tertiary)]">Qty {i.quantity}</p>
                    </div>
                    <p className="text-[13px] text-[var(--ink)] tabular-nums">
                      ${(i.price * i.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <Divider className="mb-5" />
              <div className="space-y-2 text-[13px] mb-5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">{itemCount} items</span>
                  <span className="text-[var(--ink)] tabular-nums">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Shipping</span>
                  <span className="text-[var(--ink)]">Free</span>
                </div>
              </div>
              <Divider className="mb-5" />
              <div className="flex items-center justify-between mb-7">
                <span className="text-[15px] font-medium text-[var(--ink)]">Total</span>
                <span className="text-2xl text-[var(--ink)] tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>

              <PremiumButton
                type="submit"
                variant="accent"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Placing order…" : (
                  <>
                    <Check className="size-4" /> Place order
                  </>
                )}
              </PremiumButton>
              <button
                type="button"
                onClick={() => navigate("cart")}
                className="mt-4 text-[12px] text-[var(--text-tertiary)] hover:text-[var(--ink)] transition-colors inline-flex items-center gap-1.5 mx-auto"
              >
                <ArrowLeft className="size-3.5" /> Back to bag
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-[12px] font-medium text-[var(--ink)] mb-2 tracking-wide">
        {label} {required && <span className="text-[var(--text-tertiary)]">*</span>}
      </span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={3}
          className="input-premium"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="input-premium"
        />
      )}
    </label>
  );
}
