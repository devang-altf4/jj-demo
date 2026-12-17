import type { Metadata } from "next";

export const SITE_URL = "https://www.jandjequitygroup.com";
export const SITE_NAME = "J&J Equity Group";
export const OG_IMAGE_PATH = "/og-image.png";

export const SITE_DESCRIPTION =
  "J&J Equity Group purchases Google Ads antitrust claims ($5.3B+) and Power 5 college athlete NIL settlements ($530M+) worldwide, and helps first-time home buyers in Texas get approved with $0 down.";

export const CORE_KEYWORDS = [
  "J&J Equity Group",
  "J and J Equity Group",
  "JJ Equity Group",
  "jandjequitygroup",
  "James Jones IV",
  "Google Ads antitrust claims",
  "sell Google Ads antitrust claim",
  "Power 5 athlete NIL settlements",
  "sell NIL claim",
  "college athlete NIL payout",
  "Texas first-time home buyer $0 down",
  "zero down home buyer Texas",
];

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
}: PageMetadataInput): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl =
    normalizedPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    keywords: [...CORE_KEYWORDS, ...keywords],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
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
      title: fullTitle,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
