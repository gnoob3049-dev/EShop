"use client";

import { useProducts } from "@/context/ProductsContext";
import { useRouter } from "@/context/RouterContext";
import { ProductCard } from "@/components/ProductCard";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { Search, X, ArrowUpDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "price-asc" | "price-desc";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
];

export function ProductsView() {
  const { products, loading } = useProducts();
  const { params, navigate } = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  useEffect(() => {
    if (params.category) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync filter from URL param
      setCategory(params.category);
    }
  }, [params.category]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      default:
        list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return list;
  }, [products, category, search, sort]);

  return (
    <div>
      {/* Header */}
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-12 lg:pb-16">
        <div className="max-w-[1400px] mx-auto">
          <SectionLabel className="block mb-6">The collection</SectionLabel>
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)]">
              All goods
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)]">
              <span className="text-[var(--ink)] tabular-nums">{filtered.length}</span> of {products.length}
            </p>
          </div>
        </div>
      </section>

      <Divider />

      {/* Controls */}
      <section className="px-5 sm:px-8 lg:px-12 py-8 lg:py-10 sticky top-16 lg:top-20 z-30 bg-white/70 backdrop-blur-xl border-b border-[var(--line)]">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-8">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 size-[18px] text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search the collection"
                className="w-full bg-transparent border-0 border-b border-[var(--line-strong)] pl-7 pr-8 py-2.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--ink)] transition-colors duration-300"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--ink)] transition-colors"
                  aria-label="Clear search"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <FilterChip
                active={category === "all"}
                onClick={() => {
                  setCategory("all");
                  navigate("products");
                }}
              >
                All
              </FilterChip>
              {CATEGORIES.map((c) => (
                <FilterChip
                  key={c}
                  active={category === c}
                  onClick={() => {
                    setCategory(c);
                    navigate("products", { category: c });
                  }}
                >
                  {c}
                </FilterChip>
              ))}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 lg:ml-auto">
              <ArrowUpDown className="size-4 text-[var(--text-tertiary)]" />
              <div className="flex items-center gap-1">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setSort(opt.key)}
                    className={cn(
                      "text-[12px] px-3 py-1.5 rounded-full transition-colors duration-300",
                      sort === opt.key
                        ? "bg-[var(--ink)] text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--ink)]"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
        <div className="max-w-[1400px] mx-auto">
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
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-display text-3xl text-[var(--ink)] mb-3">
                Nothing here yet
              </p>
              <p className="text-[var(--text-secondary)] mb-8">
                Try a different search or clear your filters.
              </p>
              <PremiumButton
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setSort("newest");
                  navigate("products");
                }}
              >
                Reset filters
              </PremiumButton>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14 lg:gap-x-8 lg:gap-y-20">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "text-[12px] px-3.5 py-1.5 rounded-full transition-colors duration-300 border",
        active
          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
          : "bg-transparent text-[var(--text-secondary)] border-[var(--line-strong)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
      )}
    >
      {children}
    </button>
  );
}
