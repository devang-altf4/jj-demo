import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { CAREER_OPENINGS, FOUNDER } from "@/content/institutional";

export const metadata: Metadata = {
  title: "Careers | J&J Equity Group",
  description:
    "Join J&J Equity Group across Google Ads antitrust claim acquisitions, Power 5 athlete NIL settlements, and Texas first-time home buyer advisory.",
};

export default function CareersPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Careers"
      title="Build Your Career With Us."
      lead="We look for driven, high-integrity partners ready to work directly with business owners, college athletes, and first-time home buyers."
      backgroundImage="/images/pages/careers-bg.png"
      backgroundAlt="Executive architectural terrace overlooking city skyline"
    >
      <section className="space-y-8">
        <div
          data-reveal=""
          className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-white/20 pb-5"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
              Opportunities
            </p>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-5xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
              Growing Our Team
            </h2>
          </div>
          <a
            href={`mailto:${FOUNDER.email}?subject=Careers%20at%20J%26J%20Equity%20Group`}
            className="text-xs text-white/75 hover:text-white transition-colors"
          >
            Direct inquiries: {FOUNDER.email} ↗
          </a>
        </div>

        <div data-reveal-stagger="" className="space-y-5">
          {CAREER_OPENINGS.map((role) => (
            <div
              key={role.id}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
                  <span>{role.department}</span>
                  <span>·</span>
                  <span>{role.location}</span>
                </div>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-normal text-white">
                  {role.title}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">
                  {role.summary}
                </p>
              </div>

              <Link
                href="/contact"
                className="focus-ring inline-flex items-center justify-center rounded-full border border-white/45 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#05080F] transition-colors shrink-0 self-start sm:self-center"
              >
                Inquire →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </InstitutionalPageShell>
  );
}
