import type { Metadata } from "next";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { INSIGHTS_ARTICLES } from "@/content/institutional";

export const metadata: Metadata = {
  title: "News & Insights | J&J Equity Group",
  description: "Firm announcements, market perspectives, and regulatory briefs from J&J Equity Group.",
};

export default function InsightsPage() {
  return (
    <InstitutionalPageShell
      eyebrow="News & Insights"
      title="Perspectives & Announcements."
      lead="Industry commentary, transaction updates, and firm news from J&J Equity Group."
      backgroundImage="/images/pages/insights-bg.png"
      backgroundAlt="Reflective dark glass skyscraper facade at night"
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
          </article>
        ))}
      </section>
    </InstitutionalPageShell>
  );
}
