import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
  // Only a fallback now: pages use the Khotwa brand fonts, so these are not downloaded up front.
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "مبادرة خطوة | Khotwa Initiative",
  description:
    "جرّب تكون موظف قبل ما تتخرّج | أسبوع واحد مع فريق حقيقي في شركة سعودية",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <head>
        {/* The brand fonts every page uses: fetched early so text shows in the right font from the start. */}
        <link rel="preload" href="/preview/fonts/regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/preview/fonts/bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body
        className={`${cairo.variable} ${inter.variable} font-cairo bg-gray-50 text-gray-800 antialiased selection:bg-brand selection:text-white transition-colors duration-300`}
      >
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
