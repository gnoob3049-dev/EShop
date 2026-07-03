"use client";

import { useEffect } from "react";
import { RouterProvider, useRouter } from "@/context/RouterContext";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ProductsProvider, useProducts } from "@/context/ProductsContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeView } from "@/components/views/HomeView";
import { ProductsView } from "@/components/views/ProductsView";
import { ProductDetailView } from "@/components/views/ProductDetailView";
import { CartView } from "@/components/views/CartView";
import { CheckoutView } from "@/components/views/CheckoutView";
import { OrderConfirmationView } from "@/components/views/OrderConfirmationView";
import { OrdersView } from "@/components/views/OrdersView";
import { AdminView } from "@/components/views/AdminView";
import { LoginView } from "@/components/views/LoginView";
import { RegisterView } from "@/components/views/RegisterView";

function CurrentView() {
  const { view } = useRouter();
  switch (view) {
    case "home":
      return <HomeView />;
    case "products":
      return <ProductsView />;
    case "product":
      return <ProductDetailView />;
    case "cart":
      return <CartView />;
    case "checkout":
      return <CheckoutView />;
    case "confirmation":
      return <OrderConfirmationView />;
    case "orders":
      return <OrdersView />;
    case "admin":
      return <AdminView />;
    case "login":
      return <LoginView />;
    case "register":
      return <RegisterView />;
    default:
      return <HomeView />;
  }
}

/** Auto-seed demo data if the board is empty on first load. */
function AutoSeeder() {
  const { products, loading, seed } = useProducts();
  useEffect(() => {
    if (!loading && products.length === 0) {
      seed().catch(() => {});
    }
  }, [loading, products.length, seed]);
  return null;
}

function Shell() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#1a1a1a" }}>
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
        <CurrentView />
      </main>
      <Footer />
      <AutoSeeder />
    </div>
  );
}

export function StoreApp() {
  return (
    <AuthProvider>
      <RouterProvider>
        <CartProvider>
          <ProductsProvider>
            <Shell />
          </ProductsProvider>
        </CartProvider>
      </RouterProvider>
    </AuthProvider>
  );
}
