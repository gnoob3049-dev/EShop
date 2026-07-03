"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";

export type View =
  | "home"
  | "products"
  | "product"
  | "cart"
  | "checkout"
  | "confirmation"
  | "admin"
  | "login"
  | "register"
  | "orders";

interface RouterParams {
  productId?: string;
  orderId?: string;
  category?: string;
  [key: string]: string | undefined;
}

interface RouterState {
  view: View;
  params: RouterParams;
  navigate: (view: View, params?: RouterParams) => void;
}

const RouterContext = createContext<RouterState | null>(null);

function parseHash(): { view: View; params: RouterParams } {
  if (typeof window === "undefined") return { view: "home", params: {} };
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [path, queryStr] = hash.split("?");
  const segments = path.split("/").filter(Boolean);
  const params: RouterParams = {};
  let view: View = "home";

  if (segments.length === 0) view = "home";
  else {
    const seg = segments[0] as View;
    view = seg;
    if (seg === "product" && segments[1]) params.productId = segments[1];
    if (seg === "confirmation" && segments[1]) params.orderId = segments[1];
  }

  if (queryStr) {
    const sp = new URLSearchParams(queryStr);
    sp.forEach((v, k) => {
      params[k] = v;
    });
  }

  return { view, params };
}

function buildHash(view: View, params: RouterParams): string {
  let path = `#/${view === "home" ? "" : view}`;
  if (view === "product" && params.productId) path = `#/product/${params.productId}`;
  if (view === "confirmation" && params.orderId) path = `#/confirmation/${params.orderId}`;
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined) return;
    if (k === "productId" || k === "orderId") return; // already in path
    query.set(k, v);
  });
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ view: View; params: RouterParams }>(() =>
    parseHash()
  );

  useEffect(() => {
    const onHashChange = () => setState(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((view: View, params: RouterParams = {}) => {
    const hash = buildHash(view, params);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setState({ view, params });
    }
    // scroll to top on navigation
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <RouterContext.Provider value={{ ...state, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used within RouterProvider");
  return ctx;
}
