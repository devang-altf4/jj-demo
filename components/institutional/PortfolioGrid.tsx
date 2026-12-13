"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PORTFOLIO_ENTRIES,
  type PortfolioSector,
} from "@/content/institutional";

const SECTORS: { id: PortfolioSector; label: string }[] = [
  { id: "all", label: "All Mandates" },
  { id: "google-ads", label: "Google Ads Antitrust" },
  { id: "athlete-nil", label: "Athlete NIL" },
  { id: "real-estate", label: "Texas Real Estate" },
];

export function PortfolioGrid() {
  const [sector, setSector] = useState<PortfolioSector>("all");

  const visible =
    sector === "all"
      ? PORTFOLIO_ENTRIES
      : PORTFOLIO_ENTRIES.filter((entry) => entry.sector === sector);

  return (
    <section className="space-y-10">
      <div
        data-reveal=""
        className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-white/20 pb-5"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.8)]">
            Active Mandates
          </p>
          <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
            Core Verticals &amp; Acquisition Programs
          </h2>
        </div>

        <div className="flex flex-wrap gap-5">
          {SECTORS.map((tab) => {
            const active = sector === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSector(tab.id)}
                className={`focus-ring pb-1 text-xs font-medium uppercase tracking-[0.16em] border-b transition-colors cursor-pointer ${
                  active
                    ? "border-white text-white"
                    : "border-transparent text-white/60 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div data-reveal-stagger="" className="grid gap-8 md:grid-cols-3">
        {visible.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col justify-between border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-7 sm:p-8 space-y-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-[#080E1C]/78 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                <span>{item.sectorLabel}</span>
                <span>{item.status}</span>
              </div>

              <div className="space-y-1">
                <span className="font-serif-display text-3xl text-white tabular-nums">
                  {item.scale}
                </span>
                <h3 className="text-xl font-medium text-white leading-snug">
                  {item.name}
                </h3>
              </div>

              <p className="text-sm text-white/75 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="border-t border-white/10 pt-5 space-y-3">
              <p className="text-xs text-white/70 leading-relaxed">
                {item.eligibilityHighlight}
              </p>
              <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-white/55">
                <span>{item.coverage}</span>
                <Link
                  href="/contact"
                  className="text-white hover:text-white/75 transition-colors"
                >
                  Inquire →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
