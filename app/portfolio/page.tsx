import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { ATHLETE_NIL_METRICS } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Athlete NIL Claims",
  description:
    "Over $530M in Power 5 college athlete NIL settlements purchased by J&J Equity Group. Eligible athletes from the 2015–2016 through 2024–2025 seasons can get paid today instead of waiting 10–20 years.",
  path: "/portfolio",
  keywords: ["House v NCAA NIL settlement", "Power 5 athlete NIL claim buyer", "sell NIL settlement"],
});

const ATHLETE_STEPS = [
  {
    code: "01",
    title: "Confirm Power 5 Eligibility",
    detail:
      "If you attended a Power 5 school at any time starting from the 2015–2016 season through the 2024–2025 season, a settlement claim has been filed on your behalf.",
  },
  {
    code: "02",
    title: "Review Your Claim Value",
    detail:
      "Connect directly with our team to review your seasons, school, and claim details with transparent, straightforward communication.",
  },
  {
    code: "03",
    title: "Get Paid Today",
    detail:
      "Receive immediate payout for your claim instead of waiting 10–20 years through appeals and stretched-out annual installments—servicing athletes in any state or country.",
  },
] as const;

export default function AthleteNilClaimsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Athlete NIL Claims"
      title="Power 5 College Athlete NIL Settlements."
      lead="If you attended a Power 5 school at any time from the 2015–2016 season through the 2024–2025 season, a claim has been filed on your behalf. We have bought over $530M in NIL settlements to help athletes get paid now instead of waiting 10–20 years."
      backgroundImage="/images/pages/portfolio-bg.png"
      backgroundAlt="Sunlit Miami waterfront glass skyline"
      heroAlign="top-right"
    >
      {/* Verified Athlete NIL Track Record */}
      <section className="space-y-4">
        <div
          data-reveal-stagger=""
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {ATHLETE_NIL_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-6 sm:p-7 space-y-2 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <p className="font-serif-display text-4xl sm:text-5xl font-normal text-[#0B1628] tabular-nums">
                {metric.value}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1628]">
                {metric.label}
              </p>
              <p className="text-xs text-[#475569] leading-relaxed">
                {metric.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Eligibility & Immediate Payout Overview */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-12 grid gap-10 lg:grid-cols-12 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Power 5 Eligibility
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#0B1628] leading-tight">
            Don&apos;t Wait 10–20 Years for Your NIL Payout
          </h2>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#0B1628]/12 text-sm text-[#334155]">
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Eligible Schools
            </span>
            <span className="text-right text-[#0B1628] font-medium">
              Power 5 Conferences
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Eligible Seasons
            </span>
            <span className="text-right text-[#0B1628] font-medium">
              2015–2016 through 2024–2025
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Total NIL Bought
            </span>
            <span className="text-right text-[#0B1628] font-semibold">
              Over $530M Purchased
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Geographic Reach
            </span>
            <span className="text-right text-[#0B1628] font-medium">
              Any State, Any Country
            </span>
          </div>
        </div>
      </section>

      {/* 3-Step Athlete Process */}
      <section className="space-y-8">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
            How It Works
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white">
            Simple Path to Immediate Payout
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
          {ATHLETE_STEPS.map((step) => (
            <div
              key={step.code}
              className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-[#64748B] tabular-nums">
                {step.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-[#0B1628]">
                {step.title}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct CTA */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#0B1628]">
            Played at a Power 5 school between 2015–2025?
          </h2>
          <p className="text-sm text-[#475569]">
            Reach out directly to our team to get paid for your NIL claim now.
          </p>
        </div>
        <Link
          href="/contact"
          className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors shrink-0"
        >
          Sell Your Athlete Claim →
        </Link>
      </section>
    </InstitutionalPageShell>
  );
}
