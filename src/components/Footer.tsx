"use client";

import { useRouter, type View } from "@/context/RouterContext";
import { Divider } from "@/components/premium";

export function Footer() {
  const { navigate } = useRouter();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <Divider />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
        {/* Top — large editorial statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h3 className="font-display text-3xl lg:text-5xl tracking-tight text-[var(--ink)] leading-[1.05]">
              Considered goods,
              <br />
              delivered quietly.
            </h3>
            <p className="mt-6 text-[15px] text-[var(--text-secondary)] max-w-md leading-relaxed">
              A small storefront for objects worth keeping. No noise, no clutter
              — just the things you choose, sent on their way.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-8">
            <p className="eyebrow mb-5">Shop</p>
            <ul className="space-y-3">
              {(
                [
                  ["home", "Home"],
                  ["products", "All Goods"],
                  ["cart", "Cart"],
                  ["orders", "My Orders"],
                ] as [View, string][]
              ).map(([v, label]) => (
                <li key={v}>
                  <button
                    onClick={() => navigate(v)}
                    className="text-[14px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors duration-300"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="eyebrow mb-5">Account</p>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => navigate("login")}
                  className="text-[14px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors duration-300"
                >
                  Sign in
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("register")}
                  className="text-[14px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors duration-300"
                >
                  Create account
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("admin")}
                  className="text-[14px] text-[var(--text-secondary)] hover:text-[var(--ink)] transition-colors duration-300"
                >
                  Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="eyebrow mb-5">Studio</p>
            <ul className="space-y-3 text-[14px] text-[var(--text-secondary)]">
              <li>Curated since 2024</li>
              <li>Shipped worldwide</li>
              <li>Refined in detail</li>
            </ul>
          </div>
        </div>

        <Divider className="mt-16 lg:mt-24" />

        {/* Bottom */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-display text-lg text-[var(--ink)]">ShopEasy</p>
          <p className="text-[12px] text-[var(--text-tertiary)] tracking-wide">
            © {year} ShopEasy. All rights reserved.
          </p>
          <p className="text-[12px] text-[var(--text-tertiary)] tracking-wide">
            Crafted with care
          </p>
        </div>
      </div>
    </footer>
  );
}
