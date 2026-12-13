import type { Metadata } from "next";
import Link from "next/link";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { INSIGHTS_ARTICLES } from "@/content/institutional";

export const metadata: Metadata = {
  title: "News & Insights | J&J Equity Group",
  description:
    "Briefings on Google Ads antitrust claims, Power 5 college athlete NIL settlements, and Texas $0 down first-time home buyer approvals.",
};

export default function InsightsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="News & Insights"
      title="Perspectives & Briefings."
      lead="Insights on Google Ads antitrust claim acquisitions, Power 5 college athlete NIL settlements, and $0 down homeownership in Texas."
      backgroundImage="/images/pages/insights-bg.png"
      backgroundAlt="Reflective architectural glass skyscraper facade"
    >
      <section data-reveal-stagger="" className="space-y-6">
        {INSIGHTS_ARTICLES.map((article) => (
          <article
            key={article.id}
            className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-8 sm:p-10 space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          >
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
              <span>{article.category}</span>
              <span>·</span>
              <span>{article.date}</span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-4xl font-normal text-white">
              {article.title}
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-3xl">
              {article.excerpt}
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="focus-ring inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/85 hover:text-white transition-colors"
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
