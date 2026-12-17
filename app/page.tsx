import Link from "next/link";
import { NightLandingExperience } from "@/components/kaseya/NightLandingExperience";
import { AtlasMotionExperience } from "@/components/atlas/AtlasMotionExperience";
import { ContactSection } from "@/components/sections/ContactSection";
import { FOUNDER, INSTITUTIONAL_NAV } from "@/content/institutional";

const siteVersion =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

export default function HomePage() {
  if (siteVersion === "concept2") {
    return (
      <main className="bg-[#111211]">
        <AtlasMotionExperience />
        <ContactSection surface="dark" includeIllustrative />
      </main>
    );
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-[#F7F9FC] text-[#0B1628] focus:outline-none"
    >
      {/* Semantic SSR summary & crawlable site navigation for screen readers and search engines (zero visual impact) */}
      <section className="sr-only" aria-label="J&J Equity Group overview">
        <h1>J&amp;J Equity Group</h1>
        <p>
          Founded by {FOUNDER.name}, J&amp;J Equity Group purchases Google Ads
          antitrust claims ($5.3B+ acquired within the last 7 months) and Power
          5 college athlete NIL settlements ($530M+ acquired for eligible
          2015–2016 through 2024–2025 athletes) from any state or country, and
          helps first-time home buyers in Texas get approved with $0 down.
        </p>
        <nav aria-label="Site directory">
          <ul>
            {INSTITUTIONAL_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/contact">Contact Us</Link>
            </li>
            <li>
              <Link href="/accessibility">Accessibility Statement</Link>
            </li>
            {FOUNDER.linkedin && (
              <li>
                <a
                  href={FOUNDER.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {FOUNDER.name} on LinkedIn
                </a>
              </li>
            )}
          </ul>
        </nav>
      </section>

      <NightLandingExperience />
    </main>
  );
}
