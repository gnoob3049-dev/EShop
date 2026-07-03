"use client";

import type { Product } from "@/lib/types";
import { useRouter } from "@/context/RouterContext";
import { useCart } from "@/context/CartContext";
import { FlapButton } from "@/components/solari";
import { cn } from "@/lib/utils";
import { Plus, ArrowRight } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  const { navigate } = useRouter();
  const { addItem } = useCart();

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div
      className="solari-panel p-3 flex flex-col group cursor-pointer transition-all hover:border-[#4a4a4a] hover:-translate-y-0.5"
      onClick={() => navigate("product", { productId: product.id })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate("product", { productId: product.id });
      }}
    >
      {/* image */}
      <div className="relative aspect-square overflow-hidden border border-[#2a2a2a] mb-3 bg-[#0e0e0e]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          style={{ filter: "brightness(0.85) contrast(1.05) sepia(0.15) saturate(0.9)" }}
          loading="lazy"
        />
        {/* amber scanline overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.15) 3px, rgba(0,0,0,0.15) 4px)",
          }}
        />
        {/* category tag */}
        <span className="absolute top-1.5 left-1.5 text-[9px] tracking-[0.2em] px-1.5 py-0.5 bg-black/70 border border-[#333] text-amber-glow">
          {product.category}
        </span>
        {/* stock badge */}
        <span
          className={cn(
            "absolute top-1.5 right-1.5 text-[9px] tracking-[0.2em] px-1.5 py-0.5 border",
            outOfStock
              ? "badge-out-stock"
              : lowStock
              ? "badge-low-stock"
              : "badge-in-stock"
          )}
        >
          {outOfStock ? "SOLD OUT" : lowStock ? `LOW · ${product.stock}` : "IN STOCK"}
        </span>
      </div>

      {/* name */}
      <h3 className="text-sm text-amber-glow tracking-wider leading-tight mb-1 line-clamp-2 min-h-[2.5rem]">
        {product.name}
      </h3>
      <p className="text-[11px] text-amber-dim line-clamp-2 mb-3 flex-1 leading-relaxed">
        {product.description}
      </p>

      {/* price + add */}
      <div className="flex items-center justify-between gap-2 mt-auto">
        <div className="flex flex-col">
          <span className="text-[9px] text-amber-dim tracking-[0.2em]">PRICE</span>
          <span className="text-lg text-amber-bright text-amber-glow leading-none">
            ${product.price.toFixed(2)}
          </span>
        </div>
        <FlapButton
          size="sm"
          variant="primary"
          disabled={outOfStock}
          onClick={(e) => {
            e.stopPropagation();
            addItem(product, 1);
          }}
        >
          <Plus className="size-3.5" />
          ADD
        </FlapButton>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate("product", { productId: product.id });
        }}
        className="mt-2 text-[10px] text-amber-dim hover:text-amber-glow tracking-[0.2em] flex items-center gap-1 transition-colors w-fit"
      >
        VIEW DETAILS <ArrowRight className="size-3" />
      </button>
    </div>
  );
}
