"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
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
      <div className="px-5 sm:px-8 lg:px-12 py-32">
        <div className="max-w-[1400px] mx-auto">
          <div className="product-stage aspect-[4/5] lg:aspect-[16/12] max-w-2xl mx-auto animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <p className="font-display text-4xl text-[var(--ink)] mb-4">Not found</p>
        <p className="text-[var(--text-secondary)] mb-8">
          This piece doesn&apos;t seem to exist.
        </p>
        <PremiumButton onClick={() => navigate("products")}>
          <ArrowLeft className="size-4" /> Back to shop
        </PremiumButton>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    toast.success(`Added ${qty} to bag`);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    addItem(product, qty);
    navigate("cart");
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-10">
        <div className="max-w-[1400px] mx-auto flex items-center gap-1.5 text-[12px] text-[var(--text-tertiary)]">
          <button onClick={() => navigate("home")} className="hover:text-[var(--ink)] transition-colors">
            Home
          </button>
          <ChevronRight className="size-3" />
          <button onClick={() => navigate("products")} className="hover:text-[var(--ink)] transition-colors">
            Shop
          </button>
          <ChevronRight className="size-3" />
          <span className="text-[var(--text-secondary)] truncate max-w-[14rem]">
            {product.name}
          </span>
        </div>
      </div>

      <section className="px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">
          {/* Image — large, borderless, floating */}
          <div className="lg:sticky lg:top-28 h-fit">
            <div className="relative product-stage aspect-[4/5]">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {outOfStock ? (
                <span className="absolute bottom-4 left-4 tag-out">Sold out</span>
              ) : lowStock ? (
                <span className="absolute bottom-4 left-4 tag-low">Only {product.stock} left</span>
              ) : null}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <SectionLabel className="block mb-5">{product.category}</SectionLabel>
            <h1 className="font-display text-4xl lg:text-6xl tracking-tight text-[var(--ink)] leading-[1.02] mb-6">
              {product.name}
            </h1>
            <p className="text-2xl lg:text-3xl text-[var(--ink)] tabular-nums mb-10">
              ${product.price.toFixed(2)}
            </p>

            <Divider className="mb-8" />

            <div className="mb-10">
              <SectionLabel className="block mb-3">Description</SectionLabel>
              <p className="text-[16px] lg:text-[17px] text-[var(--text-secondary)] leading-[1.7]">
                {product.description}
              </p>
            </div>

            <div className="flex items-center gap-6 mb-8 text-[13px]">
              <div>
                <p className="eyebrow-tight mb-1">Availability</p>
                <p className={cn("font-medium", outOfStock ? "text-[var(--text-tertiary)]" : "text-[var(--ink)]")}>
                  {outOfStock ? "Sold out" : `${product.stock} in stock`}
                </p>
              </div>
              <div className="w-px h-8 bg-[var(--line)]" />
              <div>
                <p className="eyebrow-tight mb-1">Reference</p>
                <p className="font-medium text-[var(--ink)] tabular-nums">
                  {product.id.slice(-6).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between mb-6">
              <SectionLabel>Quantity</SectionLabel>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="size-10 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--ink)] transition-colors duration-300 disabled:opacity-30 disabled:hover:border-[var(--line-strong)]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-10 text-center text-[16px] font-medium tabular-nums">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  disabled={outOfStock || qty >= (product.stock || 99)}
                  className="size-10 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--ink)] transition-colors duration-300 disabled:opacity-30 disabled:hover:border-[var(--line-strong)]"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            {/* Subtotal */}
            <div className="flex items-center justify-between py-5 border-y border-[var(--line)] mb-6">
              <span className="text-[14px] text-[var(--text-secondary)]">Subtotal</span>
              <span className="text-2xl text-[var(--ink)] tabular-nums">
                ${(product.price * qty).toFixed(2)}
              </span>
            </div>

            {/* Primary CTAs — Add to Cart (sage accent) most prominent, Buy Now below */}
            <div className="flex flex-col gap-3">
              <PremiumButton
                variant="accent"
                size="lg"
                className="w-full"
                disabled={outOfStock}
                onClick={handleAdd}
              >
                {added ? (
                  <>
                    <Check className="size-4" /> Added to bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-4" /> Add to bag
                  </>
                )}
              </PremiumButton>
              <PremiumButton
                variant="outline"
                size="lg"
                className="w-full"
                disabled={outOfStock}
                onClick={handleBuyNow}
              >
                Buy now
              </PremiumButton>
            </div>

            <button
              onClick={() => navigate("products")}
              className="mt-8 text-[13px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors inline-flex items-center gap-1.5 self-start"
            >
              <ArrowLeft className="size-3.5" /> Continue shopping
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
