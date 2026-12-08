import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";

export const metadata: Metadata = {
  title: "Settlements | J&J Equity Group",
  description: "Institutional overview of court-approved structured settlement acquisitions at J&J Equity Group.",
};

const PROCESS_STAGES = [
  {
    code: "01",
    title: "Confidential Consultation",
    detail:
      "We review existing payment schedules, policy terms, and individual goals directly with the payee or their advisor.",
  },
  {
    code: "02",
    title: "Transparent Documentation",
    detail:
      "Clear written disclosures are provided in accordance with applicable state and federal transfer statutes prior to any commitment.",
  },
  {
    code: "03",
    title: "Judicial Review & Closing",
    detail:
      "Every transfer is reviewed and approved by a state court judge under applicable Structured Settlement Protection Acts (SSPAs) and IRC §5891.",
  },
] as const;

export default function SettlementsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Settlements"
      title="Structured Settlements."
      lead="We acquire structured settlement and periodic annuity payment streams through a transparent, court-approved transfer process."
      backgroundImage="/images/pages/settlements-bg.png"
      backgroundAlt="Uplighted classical stone architectural colonnade at night"
    >
      <section data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
        {PROCESS_STAGES.map((stage) => (
          <div
            key={stage.code}
            className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          >
            <span className="text-xs font-semibold tracking-[0.22em] text-white/55 tabular-nums">
              {stage.code}
            </span>
            <h2 className="font-serif-display text-2xl font-normal text-white">
              {stage.title}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              {stage.detail}
            </p>
          </div>
        ))}
      </section>

      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/70 backdrop-blur-md p-8 sm:p-10 space-y-3 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/60">
          Regulatory &amp; Judicial Standards
        </p>
        <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl">
          Structured settlement payment transfers require formal court approval
          under applicable state Structured Settlement Protection Acts (SSPAs)
          and Internal Revenue Code §5891. Payees are encouraged to consult
          independent professional, legal, or financial advisors before entering
          into any transaction.
        </p>
      </section>

      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Speak with our settlements team.
          </h2>
          <p className="text-sm text-white/70">
            Every conversation is confidential and without obligation.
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
