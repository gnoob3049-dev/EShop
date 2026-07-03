"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import {
  SolariPanel,
  GrooveDivider,
  FlapButton,
  FlapText,
  LoadingFlaps,
  StatNumber,
} from "@/components/solari";
import { ArrowLeft, Minus, Plus, ShoppingBag, Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function ProductDetailView() {
  const { params, navigate } = useRouter();
  const { addItem } = useCart();
  const { products } = useProducts();
  const [product, setProduct] = useState<Product | null>(
    products.find((p) => p.id === params.productId) ?? null
  );
  const [loading, setLoading] = useState(!product);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!params.productId) return;
    const fromList = products.find((p) => p.id === params.productId);
    if (fromList) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync from cached list
      setProduct(fromList);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .getProduct(params.productId)
      .then((p) => setProduct(p))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [params.productId, products]);

  if (loading) {
    return (
      <div className="solari-panel-deep p-10 text-center">
        <LoadingFlaps text="RETRIEVING MANIFEST" housed duration={1600} className="text-lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <SolariPanel className="text-center py-12">
        <div className="text-amber-glow text-lg mb-2">DEPARTURE NOT FOUND</div>
        <FlapButton onClick={() => navigate("products")} className="mt-4">
          <ArrowLeft className="size-4" /> BACK TO DEPARTURES
        </FlapButton>
      </SolariPanel>
    );
  }

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    toast.success(`Added ${qty} × ${product.name} to baggage`);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* breadcrumb */}
      <div className="flex items-center gap-1 text-[11px] text-amber-dim tracking-[0.2em]">
        <button onClick={() => navigate("home")} className="hover:text-amber-glow">
          HOME
        </button>
        <ChevronRight className="size-3" />
        <button onClick={() => navigate("products")} className="hover:text-amber-glow">
          DEPARTURES
        </button>
        <ChevronRight className="size-3" />
        <span className="text-amber-glow truncate max-w-[12rem]">{product.name.toUpperCase()}</span>
      </div>

      <GrooveDivider />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* image */}
        <SolariPanel deep className="p-3">
          <div className="relative aspect-square overflow-hidden bg-[#0e0e0e] border border-[#2a2a2a]">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.9) contrast(1.05) sepia(0.12) saturate(0.95)" }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.12) 3px, rgba(0,0,0,0.12) 4px)",
              }}
            />
            <span className="absolute top-3 left-3 text-[10px] tracking-[0.25em] px-2 py-1 bg-black/70 border border-[#333] text-amber-glow">
              {product.category.toUpperCase()}
            </span>
            <span
              className={cn(
                "absolute top-3 right-3 text-[10px] tracking-[0.25em] px-2 py-1 border",
                outOfStock ? "badge-out-stock" : lowStock ? "badge-low-stock" : "badge-in-stock"
              )}
            >
              {outOfStock ? "SOLD OUT" : lowStock ? `LOW STOCK · ${product.stock}` : `IN STOCK · ${product.stock}`}
            </span>
          </div>
        </SolariPanel>

        {/* details */}
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-[10px] text-amber-dim tracking-[0.3em] mb-1">
              ITEM ID · {product.id.slice(-6).toUpperCase()}
            </div>
            <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.1em] leading-tight">
              <FlapText text={product.name} stagger={0.02} duration={0.4} />
            </h1>
          </div>

          <SolariPanel className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-amber-dim tracking-[0.25em]">FARE</div>
              <div className="text-3xl sm:text-4xl text-amber-bright text-amber-glow">
                ${product.price.toFixed(2)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-amber-dim tracking-[0.25em]">UNITS AVAILABLE</div>
              <div className="text-2xl">
                <StatNumber value={product.stock} digits={2} animate={false} />
              </div>
            </div>
          </SolariPanel>

          <SolariPanel title="DESCRIPTION">
            <p className="text-sm text-amber-glow/90 leading-relaxed">
              {product.description}
            </p>
          </SolariPanel>

          {/* quantity + add */}
          <SolariPanel className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-dim tracking-[0.25em]">QUANTITY</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="solari-btn h-9 w-9 p-0 disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <span className="solari-flap inline-flex items-center justify-center w-12 h-9 text-lg text-amber-glow">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  disabled={outOfStock || qty >= (product.stock || 99)}
                  className="solari-btn h-9 w-9 p-0 disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-dim tracking-[0.25em]">SUBTOTAL</span>
              <span className="text-xl text-amber-bright text-amber-glow">
                ${(product.price * qty).toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <FlapButton
                variant="primary"
                size="lg"
                className="flex-1"
                disabled={outOfStock}
                onClick={handleAdd}
              >
                {added ? (
                  <>
                    <Check className="size-4" /> ADDED TO BAGGAGE
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-4" /> ADD TO BAGGAGE
                  </>
                )}
              </FlapButton>
              <FlapButton
                size="lg"
                onClick={() => navigate("cart")}
              >
                VIEW BAGGAGE
              </FlapButton>
            </div>
          </SolariPanel>

          <FlapButton
            variant="ghost"
            onClick={() => navigate("products")}
            className="self-start"
          >
            <ArrowLeft className="size-4" /> BACK TO DEPARTURES
          </FlapButton>
        </div>
      </div>
    </div>
  );
}
