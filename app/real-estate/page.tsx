import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";

export const metadata: Metadata = {
  title: "Real Estate | J&J Equity Group",
  description: "Direct real estate investment mandate and acquisition criteria at J&J Equity Group.",
};

const FOCUS_AREAS = [
  {
    code: "01",
    title: "Commercial & Mixed-Use",
    detail:
      "Acquisitions of retail, office, hospitality, and mixed-use properties positioned in resilient urban and coastal corridors.",
  },
  {
    code: "02",
    title: "Residential & Multifamily",
    detail:
      "Direct investments in residential portfolios and multifamily communities with clear long-term fundamentals.",
  },
  {
    code: "03",
    title: "Complex & Transitional Assets",
    detail:
      "Flexible principal capital for special situations, partnership restructurings, and complex title or ownership transitions.",
  },
] as const;

export default function RealEstatePage() {
  return (
    <InstitutionalPageShell
      eyebrow="Real Estate"
      title="Direct Real Estate Investments."
      lead="We acquire residential, commercial, and transitional real estate directly using internal capital—prioritizing transparent underwriting and predictable closings."
      backgroundImage="/images/pages/real-estate-bg.png"
      backgroundAlt="Modern illuminated waterfront architectural tower at night"
    >
      <section data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
        {FOCUS_AREAS.map((area) => (
          <div
            key={area.code}
            className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          >
            <span className="text-xs font-semibold tracking-[0.22em] text-white/55 tabular-nums">
              {area.code}
            </span>
            <h2 className="font-serif-display text-2xl font-normal text-white">
              {area.title}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              {area.detail}
            </p>
          </div>
        ))}
      </section>

      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/70 backdrop-blur-md p-8 sm:p-10 grid gap-10 lg:grid-cols-12 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/60">
            What We Look For
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-white">
            Investment Criteria
          </h2>
        </div>

        <div className="lg:col-span-7 divide-y divide-white/15 text-sm text-white/80">
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Capital Source
            </span>
            <span className="text-right text-white">
              Internal Balance Sheet
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Target Transaction Size
            </span>
            <span className="text-right text-white">
              $[X]M – $[XX]M (Placeholder)
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Structures
            </span>
            <span className="text-right text-white">
              Direct Acquisitions, Joint Ventures &amp; Recapitalizations
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Geography
            </span>
            <span className="text-right text-white">
              Target U.S. Markets (Client Details Pending)
            </span>
          </div>
        </div>
      </section>

      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Have an opportunity to discuss?
          </h2>
          <p className="text-sm text-white/70">
            Connect directly with our real estate team in confidence.
          </p>
        </div>
        <Link
          href="/contact"
          className="focus-ring inline-flex items-center justify-center rounded-full border border-white bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors shrink-0"
        >
          Get in Touch →
        </Link>
      </section>
    </InstitutionalPageShell>
  );
}
