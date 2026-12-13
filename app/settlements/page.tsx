import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";

export const metadata: Metadata = {
  title: "Settlements | J&J Equity Group",
  description:
    "Sell your Google Ads antitrust claim ($5.3B+ purchased) or Power 5 college athlete NIL settlement ($530M+ purchased) with J&J Equity Group—servicing any state, any country.",
};

const PROCESS_STAGES = [
  {
    code: "01",
    title: "Reach Out Directly",
    detail:
      "Email James Jones IV or any of our Senior Partners to share basic details about your Google Ads antitrust claim or Power 5 college athlete NIL claim.",
  },
  {
    code: "02",
    title: "Claim Review & Valuation",
    detail:
      "Our team reviews your eligibility—whether you are a business with qualifying Google Ads spend or a Power 5 athlete from the 2015–2016 through 2024–2025 seasons.",
  },
  {
    code: "03",
    title: "Sell Your Claim & Get Paid",
    detail:
      "Complete straightforward purchase documentation and receive direct payout now instead of waiting years for appeals, arbitration, or multi-decade installment schedules.",
  },
] as const;

export default function SettlementsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Settlements & Claim Acquisitions"
      title="Google Ads Antitrust & Athlete NIL Claims."
      lead="Our primary focus is purchasing Google Ads antitrust claims ($5.3B+ acquired in the last 7 months) and Power 5 college athlete NIL settlements ($530M+ acquired)—helping businesses and athletes worldwide get paid now."
      backgroundImage="/images/pages/settlements-bg.png"
      backgroundAlt="Classical architectural colonnade"
    >
      {/* Dual-Pillar Primary Focus: Google Ads Antitrust + Power 5 Athlete NIL */}
      <section data-reveal-stagger="" className="grid gap-8 lg:grid-cols-2">
        {/* Pillar 1: Google Ads Antitrust Claims (Main Focus) */}
        <div className="border border-white/25 bg-[#060A14]/76 backdrop-blur-md p-8 sm:p-10 flex flex-col justify-between gap-8 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">
                Primary Focus · Businesses &amp; Advertisers
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-white tabular-nums">
                $5.3B+
              </span>
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-white leading-tight">
              Google Ads Antitrust Claims
            </h2>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Federal courts have established that Google maintained illegal
              monopolies in search and display advertising, leading to inflated
              ad pricing for businesses. While individual arbitration and
              antitrust appeals can take years to resolve, J&amp;J Equity Group
              purchases qualifying Google Ads antitrust claims directly so
              companies can unlock capital today.
            </p>

            <ul className="space-y-2.5 border-t border-white/15 pt-5 text-sm text-white/75">
              <li>
                · Over <strong className="text-white">$5.3B</strong> in Google
                Ads antitrust claims purchased within the last 7 months
              </li>
              <li>
                · Direct claim acquisition for business owners &amp; corporate
                advertisers ready to sell their claim
              </li>
              <li>
                · Servicing companies from{" "}
                <strong className="text-white">any state, any country</strong>
              </li>
            </ul>
          </div>

          <div>
            <Link
              href="/contact"
              className="focus-ring inline-flex items-center justify-center rounded-full border border-white bg-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors"
            >
              Sell Your Google Ads Claim →
            </Link>
          </div>
        </div>

        {/* Pillar 2: Power 5 College Athlete NIL Settlements */}
        <div className="border border-white/20 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col justify-between gap-8 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                Power 5 College Athletes
              </span>
              <span className="font-serif-display text-2xl sm:text-3xl text-white tabular-nums">
                $530M+
              </span>
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-white leading-tight">
              Athlete NIL Settlement Claims
            </h2>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              If you attended a Power 5 school at any time starting from the{" "}
              <strong className="text-white">2015–2016 season</strong> through
              the <strong className="text-white">2024–2025 season</strong>, a
              settlement claim has been filed on your behalf. Rather than
              waiting 10–20 years through appeals and stretched-out installment
              schedules, we purchase qualifying athlete claims so you can get
              paid now.
            </p>

            <ul className="space-y-2.5 border-t border-white/15 pt-5 text-sm text-white/75">
              <li>
                · Over <strong className="text-white">$530M</strong> in college
                athlete NIL settlements purchased
              </li>
              <li>
                · Eligible window:{" "}
                <strong className="text-white">
                  Power 5 · 2015–2016 through 2024–2025 seasons
                </strong>
              </li>
              <li>
                · Servicing athletes from{" "}
                <strong className="text-white">any state, any country</strong>
              </li>
            </ul>
          </div>

          <div>
            <Link
              href="/contact"
              className="focus-ring inline-flex items-center justify-center rounded-full border border-white/50 bg-transparent px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#05080F] transition-colors"
            >
              Sell Your Athlete Claim →
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-8">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
            How It Works
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
            Simple, Direct Claim Purchase Process
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
          {PROCESS_STAGES.map((stage) => (
            <div
              key={stage.code}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-white/55 tabular-nums">
                {stage.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-white">
                {stage.title}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {stage.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Ready to get paid for your claim?
          </h2>
          <p className="text-sm text-white/70">
            Reach out directly to James Jones IV or any Senior Partner—we
            service businesses and athletes from any state or country.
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
