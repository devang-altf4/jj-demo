import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";

export const metadata: Metadata = {
  title: "Real Estate | J&J Equity Group",
  description:
    "Helping first-time home buyers in the state of Texas get approved with $0 down through J&J Equity Group.",
};

const FOCUS_AREAS = [
  {
    code: "01",
    title: "$0 Down Approval Pathway",
    detail:
      "We help qualifying first-time home buyers in Texas get approved with $0 down—removing the traditional upfront down-payment hurdle to homeownership.",
  },
  {
    code: "02",
    title: "Statewide Texas Coverage",
    detail:
      "Dedicated support for first-time buyers looking to purchase their first home anywhere across the state of Texas.",
  },
  {
    code: "03",
    title: "Direct Partner Guidance",
    detail:
      "Work directly with James Jones IV and our Senior Partners via email or phone for straightforward, responsive guidance from initial inquiry through approval.",
  },
] as const;

export default function RealEstatePage() {
  return (
    <InstitutionalPageShell
      eyebrow="Real Estate · Texas"
      title="First-Time Home Buyers in Texas."
      lead="We help first-time home buyers across the state of Texas get approved with $0 down—making homeownership accessible with direct, transparent support."
      backgroundImage="/images/pages/real-estate-bg.png"
      backgroundAlt="Modern architectural residential tower"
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
            Program Overview
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-white">
            Texas $0 Down Home Approval
          </h2>
        </div>

        <div className="lg:col-span-7 divide-y divide-white/15 text-sm text-white/80">
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Eligible Buyers
            </span>
            <span className="text-right text-white">
              First-Time Home Buyers
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Down Payment Option
            </span>
            <span className="text-right text-white font-semibold">
              $0 Down Approval
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Service Area
            </span>
            <span className="text-right text-white">State of Texas</span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-white/55 text-xs">
              Direct Contact
            </span>
            <a
              href="mailto:james@jandjequitygroup.com"
              className="text-right text-white hover:text-white/75 transition-colors"
            >
              james@jandjequitygroup.com
            </a>
          </div>
        </div>
      </section>

      <section
        data-reveal=""
        className="border border-white/15 bg-[#060A14]/72 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-white">
            Buying your first home in Texas?
          </h2>
          <p className="text-sm text-white/70">
            Reach out to our team to learn how to get approved with $0 down.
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
