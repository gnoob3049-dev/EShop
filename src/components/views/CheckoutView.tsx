"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { SolariPanel, GrooveDivider, FlapButton, FlapText, LoadingFlaps } from "@/components/solari";
import { ArrowLeft, ArrowRight, Lock, User as UserIcon, MapPin, Phone, Check } from "lucide-react";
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
      <div className="space-y-6">
        <GrooveDivider label="CHECKIN" />
        <SolariPanel deep className="text-center py-12">
          <div className="text-amber-glow text-lg mb-2">NO BAGGAGE TO CHECK</div>
          <FlapButton variant="primary" onClick={() => navigate("products")} className="mt-4">
            BROWSE DEPARTURES
          </FlapButton>
        </SolariPanel>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <GrooveDivider label="CHECKIN" />
        <SolariPanel deep className="text-center py-12">
          <Lock className="size-10 text-amber-dim mx-auto mb-4" />
          <div className="text-xl text-amber-glow tracking-[0.15em] mb-2">
            <FlapText text="BOARDING PASS REQUIRED" stagger={0.04} />
          </div>
          <p className="text-amber-dim text-sm mb-6">
            Please check in to complete your purchase.
          </p>
          <div className="flex items-center justify-center gap-3">
            <FlapButton variant="primary" onClick={() => navigate("login")}>
              LOGIN
            </FlapButton>
            <FlapButton onClick={() => navigate("register")}>REGISTER</FlapButton>
          </div>
        </SolariPanel>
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
      toast.success("Order dispatched!");
      navigate("confirmation", { orderId: order.id });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <GrooveDivider label="CHECKIN" />
        <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3">
          PASSENGER CHECK-IN
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* form */}
        <SolariPanel title="PASSENGER MANIFEST">
          <div className="space-y-4">
            <Field
              icon={<UserIcon className="size-4" />}
              label="FULL NAME"
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
              placeholder="John Traveler"
              required
            />
            <Field
              icon={<MapPin className="size-4" />}
              label="DELIVERY ADDRESS"
              value={form.address}
              onChange={(v) => setForm((f) => ({ ...f, address: v }))}
              placeholder="123 Platform 9, Station Quarter"
              required
              textarea
            />
            <Field
              icon={<Phone className="size-4" />}
              label="PHONE NUMBER"
              value={form.phone}
              onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
              placeholder="+1 555 000 1234"
              required
              type="tel"
            />

            <div className="solari-panel p-3 flex items-center gap-2 text-[11px] text-amber-dim">
              <Lock className="size-3.5 shrink-0" />
              <span>
                Checking in as{" "}
                <span className="text-amber-glow">{user.email}</span>. Your details
                are transmitted over a secure channel.
              </span>
            </div>
          </div>
        </SolariPanel>

        {/* summary */}
        <div className="lg:sticky lg:top-32 h-fit">
          <SolariPanel deep title="ORDER SUMMARY">
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.productId} className="flex items-center gap-2 text-xs">
                  <div className="w-10 h-10 shrink-0 border border-[#2a2a2a] overflow-hidden bg-[#0e0e0e]">
                    <img
                      src={i.imageUrl}
                      alt={i.name}
                      className="w-full h-full object-cover"
                      style={{ filter: "brightness(0.8) sepia(0.2)" }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-amber-glow truncate">{i.name}</div>
                    <div className="text-amber-dim text-[10px]">
                      {i.quantity} × ${i.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="text-amber-bright">
                    ${(i.price * i.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <GrooveDivider className="my-3" />
            <div className="flex items-center justify-between text-xs">
              <span className="text-amber-dim tracking-[0.2em]">{itemCount} ITEMS</span>
              <span className="text-amber-glow">SUBTOTAL ${total.toFixed(2)}</span>
            </div>
            <GrooveDivider className="my-3" />
            <div className="flex items-center justify-between">
              <span className="text-xs text-amber-dim tracking-[0.25em]">TOTAL FARE</span>
              <span className="text-2xl text-amber-bright text-amber-glow">
                ${total.toFixed(2)}
              </span>
            </div>

            <FlapButton
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-4"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoadingFlaps text="DISPATCHING" duration={1200} />...
                </>
              ) : (
                <>
                  <Check className="size-4" /> PLACE ORDER
                </>
              )}
            </FlapButton>
          </SolariPanel>

          <FlapButton
            variant="ghost"
            onClick={() => navigate("cart")}
            className="mt-3"
          >
            <ArrowLeft className="size-4" /> BACK TO BAGGAGE
          </FlapButton>
        </div>
      </form>
    </div>
  );
}

function Field({
  icon,
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
  textarea,
}: {
  icon: React.ReactNode;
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
      <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1.5 mb-1.5">
        {icon} {label} {required && <span className="text-amber-bright">*</span>}
      </span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={3}
          className="solari-input w-full px-3 py-2 text-sm resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="solari-input w-full h-10 px-3 text-sm"
        />
      )}
    </label>
  );
}
