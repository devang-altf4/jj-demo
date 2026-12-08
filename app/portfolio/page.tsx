import type { Metadata } from "next";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { PortfolioGrid } from "@/components/institutional/PortfolioGrid";
import { PORTFOLIO_KEY_METRICS } from "@/content/institutional";

export const metadata: Metadata = {
  title: "Portfolio | J&J Equity Group",
  description: "Portfolio metrics, managed investments, and representative highlights at J&J Equity Group.",
};

export default function PortfolioPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Portfolio"
      title="Scale, Permanence & Execution."
      lead="An overview of our managed investments, representative holdings, and partner outcomes across real estate and structured assets."
      backgroundImage="/images/pages/portfolio-bg.png"
      backgroundAlt="Illuminated commercial skyline along dark waterfront at night"
    >
      {/* Standard Institutional Metrics Grid (Editable Client Placeholders) */}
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
              <p className="text-[11px] text-white/50">{metric.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filterable Representative Portfolio & Testimonials */}
      <PortfolioGrid />
    </InstitutionalPageShell>
  );
}
