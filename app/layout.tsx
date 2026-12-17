import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteEntryPreloader } from "@/components/layout/SiteEntryPreloader";
import { AccessibilityWidget } from "@/components/accessibility/AccessibilityWidget";
import { StructuredData } from "@/components/seo/StructuredData";
import {
  CORE_KEYWORDS,
  OG_IMAGE_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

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

export const metadata: Metadata =
  siteVersion === "concept2"
    ? {
        title: "J&J Equity Group | Structured Settlements & Immediate Liquidity",
        description:
          "J&J Equity Group — Converting future periodic structured settlement payments into accessible lump-sum capital on your timeline.",
      }
    : {
        metadataBase: new URL(SITE_URL),
        title: {
          default: `${SITE_NAME} | Google Ads Antitrust, Athlete NIL Claims & Texas Real Estate`,
          template: `%s | ${SITE_NAME}`,
        },
        description: SITE_DESCRIPTION,
        applicationName: SITE_NAME,
        keywords: CORE_KEYWORDS,
        authors: [{ name: "James Jones IV", url: "https://www.linkedin.com/in/james-jones-iv-047629199" }],
        creator: SITE_NAME,
        publisher: SITE_NAME,
        alternates: {
          canonical: `${SITE_URL}/`,
        },
        openGraph: {
          type: "website",
          locale: "en_US",
          url: `${SITE_URL}/`,
          siteName: SITE_NAME,
          title: `${SITE_NAME} | Google Ads Antitrust, Athlete NIL Claims & Texas Real Estate`,
          description: SITE_DESCRIPTION,
          images: [
            {
              url: OG_IMAGE_PATH,
              width: 1200,
              height: 630,
              alt: "J&J Equity Group — Google Ads Antitrust Claims, Athlete NIL Settlements & Texas Real Estate",
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${SITE_NAME} | Google Ads Antitrust, Athlete NIL Claims & Texas Real Estate`,
          description: SITE_DESCRIPTION,
          images: [OG_IMAGE_PATH],
        },
        robots: {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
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
        <StructuredData />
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
