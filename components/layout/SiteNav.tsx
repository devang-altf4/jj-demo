"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { INSTITUTIONAL_NAV } from "@/content/institutional";

const SITE_VERSION =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

const ATLAS_LINKS = [
  { label: "Process", target: "#settlement-process" },
  { label: "Horizon", target: "#atlas-skyline" },
  { label: "Ecosystem", target: "#atlas-ecosystem" },
  { label: "Contact", target: "#contact" },
];

export function SiteNav() {
  const { scrollTo } = useSmoothScroll();
  const pathname = usePathname();
  const isConcept2 = SITE_VERSION === "concept2";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isConcept2) {
    return (
      <header className="pointer-events-none fixed top-0 inset-x-0 z-40 px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6">
        <div className="mx-auto flex max-w-[1440px] items-start justify-between gap-4">
          <div className="pointer-events-auto flex flex-col items-start gap-2.5">
            <button
              type="button"
              onClick={() => scrollTo(0, { duration: 1.0 })}
              className="focus-ring cursor-pointer text-left"
              aria-label="J&J Equity Group — Return to top"
            >
              <BrandLogo
                priority
                className="h-6 sm:h-7 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
              />
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden sm:flex flex-wrap items-center gap-1"
            >
              {ATLAS_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollTo(item.target, { offset: 0, duration: 1.1 })}
                  className="focus-ring border border-[#F4F1E6]/40 bg-[#111211]/55 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F4F1E6] hover:border-[#DFBE78] hover:text-[#DFBE78] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => scrollTo("#contact", { offset: -32, duration: 1.2 })}
            className="pointer-events-auto focus-ring bg-[#F4F1E6] px-4 py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#111211] hover:bg-[#DFBE78] transition-colors cursor-pointer shrink-0"
          >
            <span className="sm:hidden">Quote</span>
            <span className="hidden sm:inline">Request a Quote</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 transition-colors duration-300 bg-gradient-to-b from-[#04070D]/85 via-[#04070D]/40 to-transparent">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-10 lg:px-14 py-4 sm:py-5">
          <Link
            href="/"
            scroll
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            className="focus-ring cursor-pointer text-left shrink-0"
            aria-label="J&J Equity Group — Home"
          >
            <BrandLogo
              priority
              className="h-7 sm:h-9 w-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]"
            />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 xl:gap-9"
          >
            {INSTITUTIONAL_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`focus-ring pb-0.5 text-xs font-medium uppercase tracking-[0.18em] transition-colors [text-shadow:0_2px_14px_rgba(0,0,0,0.95)] ${
                    active
                      ? "text-white border-b border-white"
                      : "text-white/80 hover:text-white border-b border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={`focus-ring rounded-full border px-5 sm:px-6 py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] transition-colors shadow-[0_6px_22px_rgba(0,0,0,0.45)] ${
                pathname === "/contact"
                  ? "bg-white text-[#05080F] border-white"
                  : "bg-white/10 border-white/45 text-white hover:bg-white hover:text-[#05080F]"
              }`}
            >
              Contact Us
            </Link>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden focus-ring inline-flex items-center justify-center rounded-full border border-white/30 bg-[#05080F]/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Mobile Night-Mode Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#05080F]/96 backdrop-blur-md pt-24 px-6 pb-10 lg:hidden flex flex-col justify-between"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col divide-y divide-white/10">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-4 text-lg font-medium tracking-[0.06em] text-white/85 hover:text-white"
            >
              Home
            </Link>
            {INSTITUTIONAL_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-4 text-lg font-medium tracking-[0.06em] ${
                  pathname === item.href
                    ? "text-white"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-4 text-lg font-medium tracking-[0.06em] text-white"
            >
              Contact Us
            </Link>
          </nav>
          <p className="text-xs text-white/45">J&amp;J Equity Group</p>
        </div>
      )}
    </>
  );
}
