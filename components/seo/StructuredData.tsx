import { FOUNDER } from "@/content/institutional";
import { OG_IMAGE_PATH, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

const SITE_VERSION =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

export function StructuredData() {
  if (SITE_VERSION === "concept2") return null;

  const founderSocials = FOUNDER.linkedin ? [FOUNDER.linkedin] : [];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ["J and J Equity Group", "J&J Equity", "JJ Equity Group"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}${OG_IMAGE_PATH}`,
        description: SITE_DESCRIPTION,
        email: FOUNDER.email,
        sameAs: founderSocials,
        founder: {
          "@type": "Person",
          "@id": `${SITE_URL}/#founder`,
          name: FOUNDER.name,
          jobTitle: FOUNDER.role,
          email: FOUNDER.email,
          sameAs: founderSocials,
        },
        areaServed: [
          { "@type": "Place", name: "Worldwide" },
          { "@type": "Country", name: "United States" },
          { "@type": "State", name: "Texas" },
        ],
        knowsAbout: [
          "Google Ads Antitrust Claims",
          "Power 5 College Athlete NIL Settlements",
          "Texas First-Time Home Buyer $0 Down Approvals",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            email: FOUNDER.email,
            url: `${SITE_URL}/contact`,
            availableLanguage: ["English"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ["J and J Equity Group", "J&J Equity"],
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }}
    />
  );
}
