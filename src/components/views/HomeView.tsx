"use client";

import { useProducts } from "@/context/ProductsContext";
import { useRouter } from "@/context/RouterContext";
import { ProductCard } from "@/components/ProductCard";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { CATEGORIES } from "@/lib/types";

export function HomeView() {
  const { products, loading } = useProducts();
  const { navigate } = useRouter();

  const featured = useMemo(() => products.slice(0, 8), [products]);
  const heroProduct = featured[0];
  const rest = featured.slice(1);

  return (
    <div>
      {/* ===================== HERO ===================== */}
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-28 pb-20 lg:pb-32">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-end">
            <div className="lg:col-span-7 animate-fade-up">
              <SectionLabel className="block mb-8">
                New Season — Vol. 01
              </SectionLabel>
              <h1 className="font-display text-[44px] sm:text-[72px] lg:text-[104px] leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
                Objects
                <br />
                worth
                <br />
                keeping.
              </h1>
            </div>
            <div className="lg:col-span-4 lg:col-start-9 animate-fade-up" style={{ animationDelay: "150ms" }}>
              <p className="text-[17px] lg:text-[18px] text-[var(--text-secondary)] leading-relaxed mb-8 max-w-sm">
                A quietly considered collection. Each piece chosen for how it
                lives with you — not for the season, but for the years.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <PremiumButton size="lg" onClick={() => navigate("products")}>
                  Shop the collection
                  <ArrowRight className="size-4" />
                </PremiumButton>
                <PremiumButton variant="outline" size="lg" onClick={() => navigate("cart")}>
                  View bag
                </PremiumButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Divider />

      {/* ===================== FEATURED — editorial asymmetry ===================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-20 lg:py-32">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-end justify-between mb-12 lg:mb-20">
            <div>
              <SectionLabel className="block mb-4">Featured</SectionLabel>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[var(--ink)]">
                Selected for you
              </h2>
            </div>
            <PremiumButton
              variant="link"
              className="hidden sm:inline-flex"
              onClick={() => navigate("products")}
            >
              View all
              <ArrowRight className="size-4" />
            </PremiumButton>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14 lg:gap-x-8 lg:gap-y-20">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <div className="product-stage aspect-[4/5] mb-5 animate-pulse" />
                  <div className="h-3 w-16 bg-[var(--bg-warm)] mb-2" />
                  <div className="h-4 w-32 bg-[var(--bg-warm)]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-14 lg:gap-x-8 lg:gap-y-20">
              {/* Hero product — larger, spans 2 cols on lg */}
              {heroProduct && (
                <div className="col-span-2 lg:col-span-6">
                  <div className="group cursor-pointer" onClick={() => navigate("product", { productId: heroProduct.id })}>
                    <div className="relative product-stage aspect-[5/4] lg:aspect-[16/11] mb-5">
                      <img
                        src={heroProduct.imageUrl}
                        alt={heroProduct.name}
                        className="w-full h-full object-cover transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="eyebrow-tight mb-2">{heroProduct.category}</p>
                        <h3 className="font-display text-2xl lg:text-3xl text-[var(--ink)] tracking-tight">
                          {heroProduct.name}
                        </h3>
                      </div>
                      <p className="text-lg text-[var(--ink)] tabular-nums mt-7">
                        ${heroProduct.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Rest — 2-col on mobile, 3-col within the remaining 6 cols on lg */}
              {rest.map((p) => (
                <div key={p.id} className="col-span-1 lg:col-span-2">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================== EDITORIAL STATEMENT ===================== */}
      <section className="section-warm">
        <div className="px-5 sm:px-8 lg:px-12 py-24 lg:py-40">
          <div className="max-w-[1100px] mx-auto text-center">
            <SectionLabel className="block mb-8">The philosophy</SectionLabel>
            <p className="font-display text-3xl sm:text-5xl lg:text-[56px] leading-[1.15] tracking-tight text-[var(--ink)]">
              We believe a store should feel like a calm room —
              <span className="text-[var(--text-tertiary)]"> generous space, a few good things, and the quiet confidence that you&apos;ll find what you need.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ===================== CATEGORIES ===================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-20 lg:py-32">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-12 lg:mb-20">
            <SectionLabel className="block mb-4">Browse by category</SectionLabel>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[var(--ink)]">
              Find your department
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-[var(--line)] border border-[var(--line)]">
            {CATEGORIES.map((cat, i) => {
              const count = products.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => navigate("products", { category: cat })}
                  className="group bg-white/60 backdrop-blur-sm p-8 lg:p-10 text-left hover:bg-white/80 transition-colors duration-300"
                >
                  <p className="eyebrow-tight mb-6">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="font-display text-xl lg:text-2xl text-[var(--ink)] mb-2 tracking-tight">
                    {cat}
                  </h3>
                  <p className="text-[13px] text-[var(--text-tertiary)]">
                    {count} {count === 1 ? "piece" : "pieces"}
                  </p>
                  <ArrowRight className="size-4 text-[var(--text-tertiary)] mt-6 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
