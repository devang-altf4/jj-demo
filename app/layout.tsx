import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteEntryPreloader } from "@/components/layout/SiteEntryPreloader";
import { AccessibilityWidget } from "@/components/accessibility/AccessibilityWidget";

const siteVersion =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = localFont({
  src: [
    { path: "./fonts/plus-jakarta-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    siteVersion === "concept2"
      ? "J&J Equity Group | Structured Settlements & Immediate Liquidity"
      : "J&J Equity Group",
  description:
    siteVersion === "concept2"
      ? "J&J Equity Group — Converting future periodic structured settlement payments into accessible lump-sum capital on your timeline."
      : "J&J Equity Group — Purchasing Google Ads antitrust claims ($5.3B+) and Power 5 college athlete NIL settlements ($530M+) worldwide, plus $0 down approvals for first-time home buyers in Texas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} antialiased`}
    >
      <body
        className={`min-h-screen font-sans ${
          siteVersion === "concept2"
            ? "bg-[#0B192C] text-[#F8F7F4]"
            : "bg-[#F7F9FC] text-[#0B1628]"
        }`}
      >
        <SmoothScrollProvider>
          <AccessibilityWidget />
          <SiteEntryPreloader />
          <SiteNav />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
