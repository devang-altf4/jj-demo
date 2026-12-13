import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import {
  APPROACH_PILLARS,
  FOUNDER,
  SENIOR_PARTNERS,
} from "@/content/institutional";

export const metadata: Metadata = {
  title: "About | J&J Equity Group",
  description:
    "Who we are, our focus on Google Ads antitrust claims, Power 5 athlete NIL settlements, Texas $0 down home buyers, Founder James Jones IV, and our Senior Partners.",
};

export default function AboutPage() {
  return (
    <InstitutionalPageShell
      eyebrow="About"
      title="Who We Are."
      lead="J&J Equity Group acquires Google Ads antitrust claims and Power 5 college athlete NIL settlements worldwide—and helps first-time home buyers in Texas get approved with $0 down."
      backgroundImage="/images/pages/about-bg.png"
      backgroundAlt="Minimalist executive boardroom overlooking skyline"
    >
      {/* Core Focus Pillars */}
      <section className="space-y-10">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
            What We Do
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
            Immediate Liquidity &amp; Direct Execution
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
          {APPROACH_PILLARS.map((pillar) => (
            <div
              key={pillar.code}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-white/55 tabular-nums">
                {pillar.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-white">
                {pillar.title}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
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
          className="h-[1px] w-full bg-gradient-to-r from-white/35 via-white/15 to-transparent"
        />
        <div
          data-reveal=""
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
              People
            </p>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-5xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
              Founder &amp; Senior Partners
            </h2>
          </div>
          <p className="text-xs text-white/65">
            Reach out directly to James or any Senior Partner via email.
          </p>
        </div>

        {/* Founder Feature Card */}
        <div
          data-reveal=""
          className="border border-white/25 bg-[#060A14]/76 backdrop-blur-md p-8 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-center gap-5 sm:gap-6">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/5 font-serif-display text-2xl sm:text-3xl tracking-wider text-white"
            >
              {FOUNDER.initials}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/65">
                {FOUNDER.role}
              </p>
              <h3 className="font-serif-display text-3xl sm:text-4xl font-normal text-white">
                {FOUNDER.name}
              </h3>
              <p className="text-sm text-white/70">
                Servicing athletes and companies from any state, any country.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <a
              href={`mailto:${FOUNDER.email}`}
              className="focus-ring inline-flex items-center justify-center rounded-full border border-white bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors"
            >
              {FOUNDER.email}
            </a>
            {FOUNDER.linkedin && (
              <a
                href={FOUNDER.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/5 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-white hover:bg-white hover:text-[#05080F] transition-colors"
              >
                <span>LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        {/* 15 Senior Partners Grid (Clean Monogram Cards — No AI Portraits) */}
        <div
          data-reveal-stagger=""
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SENIOR_PARTNERS.map((partner) => (
            <div
              key={partner.email}
              className="group border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-6 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_18px_44px_rgba(0,0,0,0.42)]"
            >
              <div className="flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 font-serif-display text-base tracking-wider text-white/90 group-hover:border-white/45 transition-colors"
                >
                  {partner.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
                    {partner.role}
                  </p>
                  <h3 className="font-serif-display text-xl sm:text-2xl font-normal text-white truncate">
                    {partner.name}
                  </h3>
                </div>
              </div>

              <a
                href={`mailto:${partner.email}`}
                className="focus-ring inline-flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-white/75 hover:text-white transition-colors truncate"
              >
                <span className="truncate">{partner.email}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-white/50 group-hover:text-white transition-colors"
                >
                  ↗
                </span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Glass CTA Panel */}
      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Connect with our team.
          </h2>
          <p className="text-sm text-white/70">
            Reach out directly via email to discuss your Google Ads antitrust
            claim, Power 5 NIL settlement, or Texas $0 down home approval.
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
