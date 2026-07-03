"use client";

import type { Product } from "@/lib/types";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { navigate } = useRouter();
  const { addItem } = useCart();

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product, 1);
    toast.success(`Added to bag`);
  };

  return (
    <div
      className="group cursor-pointer"
      onClick={() => navigate("product", { productId: product.id })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate("product", { productId: product.id });
      }}
    >
      {/* Floating image stage — borderless, breathes, gentle scale on hover */}
      <div className="relative product-stage aspect-[4/5] mb-5">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* Add button — fades in on hover, top-right */}
        <button
          onClick={handleAdd}
          disabled={outOfStock}
          aria-label={`Add ${product.name} to bag`}
          className={cn(
            "absolute top-3 right-3 size-10 rounded-full flex items-center justify-center transition-all duration-300",
            outOfStock
              ? "bg-white/60 text-[var(--text-tertiary)] cursor-not-allowed opacity-0"
              : "bg-white text-[var(--ink)] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[var(--ink)] hover:text-white shadow-sm"
          )}
        >
          <Plus className="size-4" />
        </button>

        {/* Sale / stock tag — bottom-left, sage only for low-stock/sale */}
        <div className="absolute bottom-3 left-3">
          {outOfStock ? (
            <span className="tag-out">Sold out</span>
          ) : lowStock ? (
            <span className="tag-low">Low stock</span>
          ) : null}
        </div>
      </div>

      {/* Typography-led info — no borders, just space */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow-tight mb-1.5">{product.category}</p>
          <h3 className="text-[15px] font-medium text-[var(--ink)] leading-snug truncate">
            {product.name}
          </h3>
        </div>
        <p className="text-[15px] text-[var(--ink)] tabular-nums shrink-0 mt-[26px]">
          ${product.price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
