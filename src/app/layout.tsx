import type { Metadata } from "next";
import { Share_Tech_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShopEasy // Departure Board",
  description:
    "ShopEasy — a mechanical split-flap storefront. Browse the board, board your cart, depart with your order.",
  keywords: ["ShopEasy", "ecommerce", "split-flap", "Solari", "departure board", "store"],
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${shareTechMono.variable} antialiased`}
        style={{
          backgroundColor: "#1a1a1a",
          color: "#e8a840",
          fontFamily: "var(--font-share-tech-mono), monospace",
        }}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
