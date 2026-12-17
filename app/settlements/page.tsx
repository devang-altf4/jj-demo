import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { GOOGLE_ADS_METRICS } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Google Ads Antitrust",
  description:
    "Sell your Google Ads antitrust claim with J&J Equity Group. Over $5.3B in Google Ads antitrust claims purchased within the last 7 months, servicing businesses from any state or country.",
  path: "/settlements",
  keywords: ["Google Ads antitrust settlement payout", "sell Google Ads claim", "Google ad tech antitrust claim buyer"],
});

const PROCESS_STAGES = [
  {
    code: "01",
    title: "Reach Out & Share Your Claim",
    detail:
      "Connect directly with our team to share basic information about your company's historical Google Ads spend and pending or eligible antitrust claim.",
  },
  {
    code: "02",
    title: "Claim Evaluation & Offer",
    detail:
      "Our acquisitions team reviews your claim details and presents a clear, straightforward purchase offer without waiting on multi-year federal appeals or arbitration timelines.",
  },
  {
    code: "03",
    title: "Sell Your Claim & Get Paid",
    detail:
      "Execute clean purchase documentation and unlock direct capital for your business now—servicing companies from any state, any country.",
  },
] as const;

export default function GoogleAdsAntitrustPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Google Ads Antitrust"
      title="Google Ads Antitrust Claims."
      lead="Our primary focus is purchasing qualifying Google Ads antitrust claims directly—helping business owners and companies worldwide sell their claims and get paid now instead of waiting years for court outcomes."
      backgroundImage="/images/pages/settlements-bg.png"
      backgroundAlt="Sunlit classical marble courthouse colonnade"
      heroAlign="bottom-left"
    >
      {/* Verified Google Ads Antitrust Track Record */}
      <section data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
        {GOOGLE_ADS_METRICS.map((metric) => (
          <div
            key={metric.label}
            className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 space-y-2 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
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
      </section>

      {/* Primary Focus Overview */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-12 grid gap-10 lg:grid-cols-12 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Why Businesses Sell Their Claims
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#0B1628] leading-tight">
            Turn Multi-Year Antitrust Litigation Into Capital Today
          </h2>
        </div>

        <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-[#334155] leading-relaxed">
          <p>
            Federal courts have established that Google maintained illegal
            monopolies in both search/text advertising and display ad tech,
            driving supracompetitive ad prices for businesses and advertisers.
          </p>
          <p>
            While pursuing individual arbitration or waiting through protracted
            federal appeals can tie up potential recovery for years, J&amp;J
            Equity Group purchases qualifying Google Ads antitrust claims
            directly. Over the last 7 months alone, we have acquired over{" "}
            <strong className="text-[#0B1628]">$5.3B</strong> in Google Ads
            antitrust claims—helping companies in{" "}
            <strong className="text-[#0B1628]">any state or country</strong> get
            paid now.
          </p>
          <div className="pt-2">
            <Link
              href="/contact"
              className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors"
            >
              Sell Your Google Ads Claim →
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Step Direct Acquisition Process */}
      <section className="space-y-8">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
            How It Works
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white">
            Direct Claim Acquisition Process
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
          {PROCESS_STAGES.map((stage) => (
            <div
              key={stage.code}
              className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-[#64748B] tabular-nums">
                {stage.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-[#0B1628]">
                {stage.title}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">
                {stage.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#0B1628]">
            Ready to sell your Google Ads antitrust claim?
          </h2>
          <p className="text-sm text-[#475569]">
            Reach out directly to our team—we service business owners and
            companies from any state, any country.
          </p>
        </div>
        <Link
          href="/contact"
          className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors shrink-0"
        >
          Contact Us →
        </Link>
      </section>
    </InstitutionalPageShell>
  );
}
