import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { PortfolioGrid } from "@/components/institutional/PortfolioGrid";
import { PORTFOLIO_KEY_METRICS } from "@/content/institutional";

export const metadata: Metadata = {
  title: "Portfolio | J&J Equity Group",
  description:
    "Over $5.3B in Google Ads antitrust claims and $530M in college athlete NIL settlements purchased worldwide, plus Texas $0 down first-time home buyer approvals.",
};

export default function PortfolioPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Portfolio"
      title="Proven Scale & Global Reach."
      lead="Over $5.3B in Google Ads antitrust claims purchased within the last 7 months and over $530M in Power 5 college athlete NIL settlements—servicing athletes and companies from any state, any country."
      backgroundImage="/images/pages/portfolio-bg.png"
      backgroundAlt="Commercial skyline along waterfront"
    >
      {/* Verified Firm Track Record Metrics */}
      <section className="space-y-4">
        <div
          data-reveal-stagger=""
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {PORTFOLIO_KEY_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-6 sm:p-7 space-y-2 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <p className="font-serif-display text-4xl sm:text-5xl font-normal text-white tabular-nums">
                {metric.value}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
                {metric.label}
              </p>
              <p className="text-[11px] text-white/60 leading-relaxed">
                {metric.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Filterable Active Verticals & Mandates */}
      <PortfolioGrid />

      {/* Direct CTA */}
      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Have a qualifying claim or home purchase?
          </h2>
          <p className="text-sm text-white/70">
            Email James Jones IV or any Senior Partner directly to start the
            conversation.
          </p>
        </div>
        <Link
          href="/contact"
          className="focus-ring inline-flex items-center justify-center rounded-full border border-white bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors shrink-0"
        >
          Contact Us →
        </Link>
      </section>
    </InstitutionalPageShell>
  );
}
