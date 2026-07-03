"use client";

import { useProducts } from "@/context/ProductsContext";
import { useRouter } from "@/context/RouterContext";
import { ProductCard } from "@/components/ProductCard";
import {
  FlapText,
  LoadingFlaps,
  StatNumber,
  SolariPanel,
  GrooveDivider,
  FlapButton,
} from "@/components/solari";
import { ArrowRight, Package, Layers, Boxes, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import { CATEGORIES } from "@/lib/types";

export function HomeView() {
  const { products, loading } = useProducts();
  const { navigate } = useRouter();

  const featured = useMemo(() => products.slice(0, 8), [products]);
  const stats = useMemo(() => {
    const totalProducts = products.length;
    const categories = new Set(products.map((p) => p.category)).size;
    const inStock = products.filter((p) => p.stock > 0).length;
    const avgPrice =
      products.length > 0
        ? products.reduce((s, p) => s + p.price, 0) / products.length
        : 0;
    return { totalProducts, categories, inStock, avgPrice };
  }, [products]);

  return (
    <div className="space-y-10">
      {/* ===================== HERO ===================== */}
      <section className="solari-glow">
        <SolariPanel deep className="relative overflow-hidden">
          {/* scanning line */}
          <div
            className="absolute left-0 right-0 h-px bg-amber/10 pointer-events-none"
            style={{
              animation: "solari-scan 8s linear infinite",
              background:
                "linear-gradient(90deg, transparent, rgba(232,168,64,0.25), transparent)",
            }}
          />
          <div className="relative z-10 py-8 sm:py-14 px-2 text-center">
            <div className="text-[10px] sm:text-xs text-amber-dim tracking-[0.4em] mb-4 solari-blink">
              ◂ NOW BOARDING · GATE 01 · ALL DEPARTURES ON TIME ▸
            </div>

            {/* hero heading with char-by-char flip */}
            <h1
              className="text-4xl sm:text-6xl md:text-7xl text-amber-glow tracking-[0.1em] mb-2"
              style={{ perspective: "800px" }}
            >
              <FlapText
                text="ALL ABOARD"
                stagger={0.06}
                duration={0.6}
                delay={0.1}
              />
            </h1>
            <h2
              className="text-2xl sm:text-4xl md:text-5xl text-amber-bright tracking-[0.15em] mb-6"
              style={{ perspective: "800px" }}
            >
              <FlapText
                text="THE SHOPEASY EXPRESS"
                stagger={0.04}
                duration={0.5}
                delay={0.5}
              />
            </h2>

            {/* loading-flap demo subtitle */}
            <div className="text-sm sm:text-base text-amber-dim tracking-[0.2em] mb-8 min-h-[1.5em]">
              <LoadingFlaps
                text=">>> SCANNING THE DEPARTURE BOARD >>>"
                duration={2000}
                housed
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <FlapButton
                variant="primary"
                size="lg"
                onClick={() => navigate("products")}
              >
                BROWSE DEPARTURES <ArrowRight className="size-4" />
              </FlapButton>
              <FlapButton size="lg" onClick={() => navigate("cart")}>
                VIEW BAGGAGE
              </FlapButton>
            </div>
          </div>
        </SolariPanel>
      </section>

      {/* ===================== STATS ===================== */}
      <section>
        <GrooveDivider label="LIVE STATUS" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
          <StatCard
            icon={<Package className="size-4" />}
            label="TOTAL ITEMS"
            value={stats.totalProducts}
          />
          <StatCard
            icon={<Layers className="size-4" />}
            label="CATEGORIES"
            value={stats.categories}
          />
          <StatCard
            icon={<Boxes className="size-4" />}
            label="IN STOCK"
            value={stats.inStock}
          />
          <StatCard
            icon={<TrendingUp className="size-4" />}
            label="AVG PRICE"
            value={Math.round(stats.avgPrice)}
            prefix="$"
          />
        </div>
      </section>

      {/* ===================== FEATURED ===================== */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <GrooveDivider label="NOW DEPARTING" />
            <h2 className="text-xl sm:text-2xl text-amber-glow tracking-[0.15em] mt-3">
              <FlapText text="FEATURED DEPARTURES" stagger={0.03} />
            </h2>
          </div>
          <FlapButton size="sm" onClick={() => navigate("products")}>
            ALL <ArrowRight className="size-3.5" />
          </FlapButton>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="solari-panel p-3 animate-pulse">
                <div className="aspect-square bg-[#1f1f1f] mb-3" />
                <div className="h-4 bg-[#1f1f1f] mb-2 w-3/4" />
                <div className="h-3 bg-[#1f1f1f] w-1/2" />
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <SolariPanel className="text-center py-10 text-amber-dim">
            No departures scheduled. Check back soon.
          </SolariPanel>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* ===================== CATEGORIES ===================== */}
      <section>
        <GrooveDivider label="DESTINATIONS" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5">
          {CATEGORIES.map((cat, i) => (
            <button
              key={cat}
              onClick={() => navigate("products", { category: cat })}
              className="solari-panel p-4 text-center group hover:border-[#4a4a4a] transition-all hover:-translate-y-0.5"
            >
              <div className="text-3xl text-amber-dim group-hover:text-amber-glow mb-2">
                <span className="solari-flap inline-flex items-center justify-center w-10 h-10 text-lg">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="text-xs text-amber-glow tracking-[0.2em]">{cat.toUpperCase()}</div>
              <div className="text-[10px] text-amber-dim mt-1">
                {products.filter((p) => p.category === cat).length} ITEMS
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  prefix,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  prefix?: string;
}) {
  return (
    <SolariPanel className="text-center">
      <div className="flex items-center justify-center gap-1.5 text-amber-dim text-[10px] tracking-[0.2em] mb-3">
        {icon}
        {label}
      </div>
      <div className="text-2xl sm:text-3xl">
        <StatNumber value={value} prefix={prefix} digits={value >= 100 ? 3 : 2} />
      </div>
    </SolariPanel>
  );
}
