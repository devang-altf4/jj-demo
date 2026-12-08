import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import {
  APPROACH_PILLARS,
  LEADERSHIP_PLACEHOLDERS,
} from "@/content/institutional";

export const metadata: Metadata = {
  title: "About | J&J Equity Group",
  description: "Who we are, our investment approach, and leadership at J&J Equity Group.",
};

export default function AboutPage() {
  return (
    <InstitutionalPageShell
      eyebrow="About"
      title="Who We Are."
      lead="J&J Equity Group is an investment firm focused on direct real estate acquisitions, structured settlements, and tailored capital solutions."
      backgroundImage="/images/pages/about-bg.png"
      backgroundAlt="Minimalist executive boardroom overlooking night skyline"
    >
      {/* Our Approach */}
      <section className="space-y-10">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
            Our Approach
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
            Disciplined, Principal-Led Investing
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

      {/* Our Team / People */}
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
              Leadership &amp; Team
            </h2>
          </div>
          <p className="text-xs text-white/60">
            Executive names &amp; bios ready for firm details.
          </p>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 sm:grid-cols-2">
          {LEADERSHIP_PLACEHOLDERS.map((person, idx) => (
            <div
              key={`${person.role}-${idx}`}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                {person.role}
              </p>
              <h3 className="font-serif-display text-2xl font-normal text-white">
                {person.name}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {person.bio}
              </p>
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
            Reach out directly for investment inquiries or general questions.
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
