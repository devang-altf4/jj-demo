import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { FOUNDER } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Accessibility Statement",
  description:
    "J&J Equity Group's commitment to digital accessibility, WCAG 2.1 Level AA conformance, assistive features, and direct contact for accessibility assistance.",
  path: "/accessibility",
});

const BUILT_IN_MEASURES = [
  {
    code: "01",
    title: "WCAG 2.1 Level AA Target",
    description:
      "Our website is designed and maintained with the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA as our benchmark across desktop and mobile devices.",
  },
  {
    code: "02",
    title: "Full Keyboard Navigation",
    description:
      "All navigation links, interactive rooftop sections, forms, and menus can be operated via keyboard (Tab, Shift+Tab, Enter, Space, Escape) with a Skip-to-Main-Content link and visible focus indicators.",
  },
  {
    code: "03",
    title: "Built-In Accessibility Controls",
    description:
      "Visitors can open Accessibility Tools at any time (right-edge button or Alt+A) to adjust text size (85%–140%), enable Grayscale, High Contrast, Negative Contrast, Light Background, Links Underline, Readable Font, Pause Animations, or Focus Highlight.",
  },
  {
    code: "04",
    title: "Reduced Motion & Semantics",
    description:
      "The site respects operating-system prefers-reduced-motion settings as well as the in-page Pause Animations toggle, uses semantic HTML landmarks, descriptive link labels, and ARIA live announcements for dynamic updates.",
  },
] as const;

export default function AccessibilityPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Accessibility"
      title="Accessibility Statement."
      lead="J&J Equity Group is committed to ensuring digital accessibility for people with disabilities and continually improving the user experience for every visitor."
      backgroundImage="/images/pages/about-bg.png"
      backgroundAlt="Sunlit minimalist executive boardroom overlooking Miami bay"
      heroAlign="top-left"
    >
      {/* Commitment & Measures */}
      <section className="space-y-10">
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
            Standards &amp; Conformance
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-normal text-white">
            Accessibility Features &amp; Ongoing Effort
          </h2>
        </div>

        <div data-reveal-stagger="" className="grid gap-6 md:grid-cols-2">
          {BUILT_IN_MEASURES.map((item) => (
            <div
              key={item.code}
              className="border border-[#0B1628]/12 bg-white/86 backdrop-blur-md p-7 sm:p-8 space-y-3 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-[#64748B] tabular-nums">
                {item.code}
              </span>
              <h3 className="font-serif-display text-2xl font-normal text-[#0B1628]">
                {item.title}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feedback & Direct Assistance */}
      <section
        data-reveal=""
        className="border border-[#0B1628]/16 bg-white/88 backdrop-blur-md p-8 sm:p-10 space-y-6 shadow-[0_22px_54px_rgba(11,22,40,0.09)]"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Feedback &amp; Assistance
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#0B1628]">
            Need Assistance or Want to Report a Barrier?
          </h2>
        </div>

        <p className="text-sm sm:text-base text-[#334155] leading-relaxed max-w-3xl">
          We welcome feedback on the accessibility of J&amp;J Equity Group&apos;s
          website. If you experience any difficulty accessing information,
          submitting an inquiry, or reviewing our Google Ads antitrust, Power 5
          athlete NIL, or Texas first-time home buyer services, please reach out
          directly and our team will assist you promptly and address the issue.
        </p>

        <div className="grid gap-6 sm:grid-cols-2 pt-2 border-t border-[#0B1628]/10">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Accessibility Contact
            </p>
            <p className="font-serif-display text-2xl text-[#0B1628]">
              {FOUNDER.name}
            </p>
            <a
              href={`mailto:${FOUNDER.email}?subject=${encodeURIComponent("Website Accessibility Feedback — J&J Equity Group")}`}
              className="focus-ring inline-block text-sm font-semibold text-[#0B1628] underline underline-offset-4 hover:text-[#334155]"
            >
              {FOUNDER.email}
            </a>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Alternative Access
            </p>
            <p className="text-sm text-[#334155] leading-relaxed">
              You may also contact any member of our leadership team directly
              through our Contact page to receive information or assistance by
              email.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href={`mailto:${FOUNDER.email}?subject=${encodeURIComponent("Website Accessibility Feedback — J&J Equity Group")}`}
            className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628] bg-[#0B1628] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors"
          >
            Email Accessibility Support ↗
          </a>
          <Link
            href="/contact"
            className="focus-ring inline-flex items-center justify-center rounded-full border border-[#0B1628]/30 bg-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1628] hover:border-[#0B1628] hover:bg-[#0B1628] hover:text-white transition-colors"
          >
            Go to Contact Page →
          </Link>
        </div>
      </section>
    </InstitutionalPageShell>
  );
}
