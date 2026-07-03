import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "ShopEasy — Considered Goods",
  description:
    "ShopEasy. A quietly considered storefront. Curated objects, generous space, effortless checkout.",
  keywords: ["ShopEasy", "ecommerce", "minimal", "considered goods", "store"],
  authors: [{ name: "ShopEasy" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} antialiased`}
        style={{
          backgroundColor: "#ffffff",
          color: "#141414",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
