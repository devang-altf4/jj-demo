import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { INSIGHTS_ARTICLES } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "News & Insights",
  description:
    "Briefings from J&J Equity Group on Google Ads antitrust claims, Power 5 college athlete NIL claims, and Texas $0 down first-time home buyer approvals.",
  path: "/insights",
});

export default function InsightsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="News & Insights"
      title="Perspectives & Briefings."
      lead="Insights on Google Ads antitrust claim acquisitions, Power 5 college athlete NIL claims, and $0 down homeownership in Texas."
      backgroundImage="/images/pages/insights-bg.png"
      backgroundAlt="Sunlit mirrored architectural glass financial skyscrapers"
      heroAlign="top-left"
    >
      <section data-reveal-stagger="" className="space-y-6">
        {INSIGHTS_ARTICLES.map((article) => (
          <article
            key={article.id}
            className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-8 sm:p-10 space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0B1628]/30 hover:bg-white/94 shadow-[0_18px_46px_rgba(11,22,40,0.08)]"
          >
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              <span>{article.category}</span>
              <span>·</span>
              <span>{article.date}</span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-4xl font-normal text-[#0B1628]">
              {article.title}
            </h2>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed max-w-3xl">
              {article.excerpt}
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="focus-ring inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1628] hover:text-[#475569] transition-colors"
              >
                <span>Speak With Our Team</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
      </section>
    </InstitutionalPageShell>
  );
}
