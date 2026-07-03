"use client";

import { useProducts } from "@/context/ProductsContext";
import { useRouter } from "@/context/RouterContext";
import { ProductCard } from "@/components/ProductCard";
import { SolariPanel, GrooveDivider, FlapButton, LoadingFlaps } from "@/components/solari";
import { Search, X, ArrowUpDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "price-asc" | "price-desc";

const SORT_LABELS: Record<SortKey, string> = {
  newest: "NEWEST",
  "price-asc": "PRICE ↑",
  "price-desc": "PRICE ↓",
};

export function ProductsView() {
  const { products, loading } = useProducts();
  const { params, navigate } = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  // pick up category from nav params (coming from home category tiles)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync filter from URL param
    if (params.category) setCategory(params.category);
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
    <div className="space-y-6">
      {/* header */}
      <div>
        <GrooveDivider label="DEPARTURE BOARD" />
        <div className="flex items-end justify-between mt-3 flex-wrap gap-3">
          <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em]">
            ALL DEPARTURES
          </h1>
          <div className="text-xs text-amber-dim tracking-[0.2em]">
            <span className="text-amber-glow">{filtered.length}</span> / {products.length} ITEMS
          </div>
        </div>
      </div>

      {/* controls panel */}
      <SolariPanel className="space-y-4">
        {/* search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-amber-dim pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="SEARCH BY NAME OR DESCRIPTION..."
            className="solari-input w-full h-10 pl-10 pr-10 text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-dim hover:text-amber-glow"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* category + sort row */}
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-amber-dim tracking-[0.25em] mr-1">FILTER:</span>
            <CategoryChip
              active={category === "all"}
              onClick={() => {
                setCategory("all");
                navigate("products");
              }}
            >
              ALL
            </CategoryChip>
            {CATEGORIES.map((c) => (
              <CategoryChip
                key={c}
                active={category === c}
                onClick={() => {
                  setCategory(c);
                  navigate("products", { category: c });
                }}
              >
                {c.toUpperCase()}
              </CategoryChip>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1">
              <ArrowUpDown className="size-3.5" /> SORT:
            </span>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                className={cn(
                  "solari-btn h-8 px-3 text-[10px]",
                  sort === k
                    ? "solari-btn-primary"
                    : "text-amber-dim hover:text-amber-glow"
                )}
              >
                {SORT_LABELS[k]}
              </button>
            ))}
          </div>
        </div>
      </SolariPanel>

      {/* grid */}
      {loading ? (
        <div className="solari-panel-deep p-10 text-center">
          <LoadingFlaps text="SCANNING DEPARTURES" housed duration={1800} className="text-lg" />
          <div className="text-xs text-amber-dim mt-3 tracking-[0.3em]">PLEASE STAND BY...</div>
        </div>
      ) : filtered.length === 0 ? (
        <SolariPanel className="text-center py-12">
          <div className="text-amber-glow text-lg mb-2">NO DEPARTURES FOUND</div>
          <div className="text-amber-dim text-sm">
            Try a different search or clear your filters.
          </div>
          <FlapButton
            className="mt-4"
            onClick={() => {
              setSearch("");
              setCategory("all");
              setSort("newest");
              navigate("products");
            }}
          >
            RESET FILTERS
          </FlapButton>
        </SolariPanel>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({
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
        "solari-btn h-8 px-3 text-[10px]",
        active ? "solari-btn-primary" : "text-amber-dim hover:text-amber-glow"
      )}
    >
      {children}
    </button>
  );
}
