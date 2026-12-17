import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { CAREER_OPENINGS, FOUNDER } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Join J&J Equity Group across Google Ads antitrust claim acquisitions, Power 5 athlete NIL claims, and Texas first-time home buyer advisory.",
  path: "/careers",
});

export default function CareersPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Careers"
      title="Build Your Career With Us."
      lead="We look for driven, high-integrity partners ready to work directly with business owners, college athletes, and first-time home buyers."
      backgroundImage="/images/pages/careers-bg.png"
      backgroundAlt="Sunlit executive architectural terrace overlooking coastal bay"
      heroAlign="top-left"
    >
      <section className="space-y-8">
        <div
          data-reveal=""
          className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-white/30 pb-5"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              Opportunities
            </p>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-5xl font-normal text-white">
              Growing Our Team
            </h2>
          </div>
          <a
            href={`mailto:${FOUNDER.email}?subject=Careers%20at%20J%26J%20Equity%20Group`}
            className="text-xs font-semibold text-white/90 hover:text-white transition-colors"
          >
            Direct inquiries: {FOUNDER.email} ↗
          </a>
        </div>

        <div data-reveal-stagger="" className="space-y-5">
          {CAREER_OPENINGS.map((role) => (
            <div
              key={role.id}
              className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-7 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  <span>{role.department}</span>
                  <span>·</span>
                  <span>{role.location}</span>
                </div>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-normal text-[#0B1628]">
                  {role.title}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {role.summary}
                </p>
              </div>

              <Link
                href="/contact"
                className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1628] hover:bg-[#0B1628] hover:text-white transition-colors shrink-0 self-start sm:self-center"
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
