import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import {
  APPROACH_PILLARS,
  FOUNDER,
  SENIOR_PARTNERS,
} from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "Who we are at J&J Equity Group — led by Founder James Jones IV and our Senior Partners, acquiring Google Ads antitrust claims ($5.3B+) and Power 5 athlete NIL claims ($530M+) worldwide, plus $0 down Texas home buyer approvals.",
  path: "/about",
  keywords: ["James Jones IV J&J Equity Group", "J&J Equity Group team", "Senior Partners"],
});

export default function AboutPage() {
  return (
    <InstitutionalPageShell
      eyebrow="About"
      title="Who We Are."
      lead="J&J Equity Group acquires Google Ads antitrust claims and Power 5 college athlete NIL claims worldwide—and helps first-time home buyers in Texas get approved with $0 down."
      backgroundImage="/images/pages/about-bg.png"
      backgroundAlt="Sunlit minimalist executive boardroom overlooking Miami bay"
      heroAlign="top-left"
    >
      {/* Core Focus Pillars */}
      <section className="space-y-10">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
            What We Do
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white">
            Immediate Liquidity &amp; Direct Execution
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
          {APPROACH_PILLARS.map((pillar) => (
            <div
              key={pillar.code}
              className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-[#64748B] tabular-nums">
                {pillar.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-[#0B1628]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership & Team */}
      <section className="space-y-10">
        <div
          data-reveal-line=""
          className="h-[1px] w-full bg-gradient-to-r from-white/50 via-white/20 to-transparent"
        />
        <div
          data-reveal=""
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              People
            </p>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-5xl font-normal text-white">
              Founder &amp; Senior Partners
            </h2>
          </div>
          <p className="text-xs font-medium text-white/80">
            Reach out directly to James or any Senior Partner via email.
          </p>
        </div>

        {/* Founder Feature Card */}
        <div
          data-reveal=""
          className="border border-[#0B1628]/18 bg-white/88 backdrop-blur-md p-8 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between shadow-[0_22px_54px_rgba(11,22,40,0.1)]"
        >
          <div className="flex items-center gap-5 sm:gap-6">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border border-[#0B1628]/20 bg-[#0B1628]/5 font-serif-display text-2xl sm:text-3xl tracking-wider text-[#0B1628]"
            >
              {FOUNDER.initials}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#475569]">
                {FOUNDER.role}
              </p>
              <h3 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#0B1628]">
                {FOUNDER.name}
              </h3>
              <p className="text-sm text-[#475569]">
                Servicing athletes and companies from any state, any country.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <a
              href={`mailto:${FOUNDER.email}`}
              className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors"
            >
              {FOUNDER.email}
            </a>
            {FOUNDER.linkedin && (
              <a
                href={FOUNDER.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#0B1628]/30 bg-white/70 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1628] hover:border-[#0B1628] hover:bg-[#0B1628] hover:text-white transition-colors"
              >
                <span>LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        {/* 15 Senior Partners Grid (Clean Light Monogram Cards — Zero AI Portraits) */}
        <div
          data-reveal-stagger=""
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SENIOR_PARTNERS.map((partner) => (
            <div
              key={partner.email}
              className="group border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-6 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_16px_40px_rgba(11,22,40,0.07)]"
            >
              <div className="flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#0B1628]/18 bg-[#0B1628]/5 font-serif-display text-base tracking-wider text-[#0B1628] group-hover:border-[#0B1628]/40 transition-colors"
                >
                  {partner.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#64748B]">
                    {partner.role}
                  </p>
                  <h3 className="font-serif-display text-xl sm:text-2xl font-normal text-[#0B1628] truncate">
                    {partner.name}
                  </h3>
                </div>
              </div>

              <a
                href={`mailto:${partner.email}`}
                className="focus-ring inline-flex items-center justify-between gap-2 border-t border-[#0B1628]/10 pt-3 text-xs text-[#334155] hover:text-[#0B1628] transition-colors truncate"
              >
                <span className="truncate">{partner.email}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[#64748B] group-hover:text-[#0B1628] transition-colors"
                >
                  ↗
                </span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Light Glass CTA Panel */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#0B1628]">
            Connect with our team.
          </h2>
          <p className="text-sm text-[#475569]">
            Reach out directly via email to discuss your Google Ads antitrust
            claim, Power 5 NIL claim, or Texas $0 down home approval.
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
