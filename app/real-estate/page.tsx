import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Real Estate — Texas $0 Down Home Buyers",
  description:
    "Helping first-time home buyers in the state of Texas get approved with $0 down through J&J Equity Group.",
  path: "/real-estate",
  keywords: ["Texas $0 down home buyer", "first-time home buyer approval Texas", "zero down Texas mortgage"],
});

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
      backgroundAlt="Sunlit modern Texas limestone and cedar residence"
      heroAlign="bottom-left"
    >
      <section data-reveal-stagger="" className="grid gap-6 md:grid-cols-3">
        {FOCUS_AREAS.map((area) => (
          <div
            key={area.code}
            className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 space-y-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
          >
            <span className="text-xs font-semibold tracking-[0.22em] text-[#64748B] tabular-nums">
              {area.code}
            </span>
            <h2 className="font-serif-display text-2xl font-normal text-[#0B1628]">
              {area.title}
            </h2>
            <p className="text-sm text-[#334155] leading-relaxed">
              {area.detail}
            </p>
          </div>
        ))}
      </section>

      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-10 grid gap-10 lg:grid-cols-12 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Program Overview
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#0B1628]">
            Texas $0 Down Home Approval
          </h2>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#0B1628]/12 text-sm text-[#334155]">
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Eligible Buyers
            </span>
            <span className="text-right text-[#0B1628] font-medium">
              First-Time Home Buyers
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Down Payment Option
            </span>
            <span className="text-right text-[#0B1628] font-semibold">
              $0 Down Approval
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Service Area
            </span>
            <span className="text-right text-[#0B1628] font-medium">
              State of Texas
            </span>
          </div>
          <div className="py-4 flex justify-between gap-6">
            <span className="uppercase tracking-[0.14em] text-[#64748B] text-xs font-semibold">
              Direct Contact
            </span>
            <a
              href="mailto:james@jandjequitygroup.com"
              className="text-right text-[#0B1628] font-medium hover:text-[#475569] transition-colors"
            >
              james@jandjequitygroup.com
            </a>
          </div>
        </div>
      </section>

      <section
        data-reveal=""
        className="border border-[#0B1628]/15 bg-white/86 backdrop-blur-md p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="space-y-1.5">
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#0B1628]">
            Buying your first home in Texas?
          </h2>
          <p className="text-sm text-[#475569]">
            Reach out to our team to learn how to get approved with $0 down.
          </p>
        </div>
        <Link
          href="/contact"
          className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors shrink-0"
        >
          Get in Touch →
        </Link>
      </section>
    </InstitutionalPageShell>
  );
}
