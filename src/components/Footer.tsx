"use client";

import { FlapText, GrooveDivider } from "@/components/solari";
import { useRouter, type View } from "@/context/RouterContext";

export function Footer() {
  const { navigate } = useRouter();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <GrooveDivider />
      <div className="solari-panel-deep border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <div className="text-amber-glow tracking-[0.25em] mb-2">
                <FlapText text="SHOPEASY" duration={0.4} stagger={0.03} keyOnText={false} />
              </div>
              <p className="text-amber-dim leading-relaxed max-w-xs">
                A mechanical storefront. Board your cart, depart with your order.
                All departures on time.
              </p>
            </div>

            <div>
              <div className="text-amber-dim tracking-[0.25em] mb-2">TERMINAL</div>
              <ul className="space-y-1">
                {(
                  [
                    ["home", "HOME"],
                    ["products", "DEPARTURES"],
                    ["cart", "BAGGAGE"],
                    ["orders", "MY ORDERS"],
                  ] as [View, string][]
                ).map(([v, label]) => (
                  <li key={v}>
                    <button
                      onClick={() => navigate(v)}
                      className="text-amber-dim hover:text-amber-glow transition-colors tracking-widest"
                    >
                      › {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-amber-dim tracking-[0.25em] mb-2">STATUS</div>
              <ul className="space-y-1 text-amber-dim">
                <li className="flex items-center gap-2">
                  <span className="solari-blink text-green-400">●</span> SYSTEM ONLINE
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-amber-glow">●</span> ALL DEPARTURES ON TIME
                </li>
                <li className="text-amber-dim/60">v1.0 · ANALOG EDITION</li>
              </ul>
            </div>
          </div>

          <GrooveDivider className="my-4" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-amber-dim tracking-[0.2em]">
            <span>© {year} SHOPEASY DEPARTURE BOARD</span>
            <span className="text-amber-dim/60">BUILT FOR THE NIGHT TRAIN</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
