"use client";

import { useEffect, useRef, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        requestAnimationFrame(() => hamburgerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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

  const isHome = pathname === "/";

  return (
    <>
      <header
        data-site-nav="true"
        data-nav-home={isHome ? "true" : "false"}
        className="pointer-events-none fixed top-0 inset-x-0 z-40 bg-transparent transition-colors duration-300"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-10 lg:px-14 py-4 sm:py-5">
          {/* J&J Equity Logo inside matching pill background */}
          <Link
            href="/"
            scroll
            data-brand-logo-link="true"
            data-nav-logo-pill="true"
            onClick={() => {
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            className="pointer-events-auto focus-ring inline-flex items-center rounded-full border border-white/20 bg-[#0B1628] px-4 sm:px-5 py-2 shadow-[0_10px_28px_rgba(11,22,40,0.26)] hover:bg-[#132544] transition-colors cursor-pointer shrink-0"
            aria-label="J&J Equity Group — Home"
          >
            <BrandLogo
              priority
              inverted={false}
              className="h-5 sm:h-6 w-auto"
            />
          </Link>

          {/* Right Controls: Contact Us Pill + Hamburger Menu Button */}
          <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className={`focus-ring rounded-full border px-5 sm:px-6 py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] shadow-[0_10px_28px_rgba(11,22,40,0.24)] transition-colors ${
                pathname === "/contact"
                  ? "bg-white text-[#0B1628] border-[#0B1628]/25"
                  : "bg-[#0B1628] border-white/20 text-white hover:bg-white hover:text-[#0B1628] hover:border-[#0B1628]"
              }`}
            >
              Contact Us
            </Link>

            <button
              ref={hamburgerRef}
              type="button"
              data-nav-hamburger="true"
              aria-expanded={menuOpen}
              aria-controls="jj-site-menu-drawer"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((v) => !v)}
              className={`focus-ring inline-flex h-10 w-10 sm:h-[42px] sm:w-[42px] items-center justify-center rounded-full border shadow-[0_10px_28px_rgba(11,22,40,0.24)] transition-colors cursor-pointer ${
                menuOpen
                  ? "bg-white border-[#0B1628]/25 text-[#0B1628]"
                  : "bg-[#0B1628] border-white/20 text-white hover:bg-white hover:text-[#0B1628] hover:border-[#0B1628]"
              }`}
            >
              {menuOpen ? (
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path
                    d="M5 5L15 15M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path
                    d="M3 5.5H17M3 10H17M3 14.5H17"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Dropdown Navigation Drawer (Desktop & Mobile) */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30 bg-[#0B1628]/22 backdrop-blur-[2px]"
          />
          <div
            id="jj-site-menu-drawer"
            data-mobile-nav-drawer="true"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed top-[74px] sm:top-[84px] right-5 sm:right-10 lg:right-14 z-40 w-[310px] max-w-[calc(100vw-40px)] rounded-2xl border border-[#0B1628]/15 bg-white/96 backdrop-blur-xl p-4 shadow-[0_24px_64px_rgba(11,22,40,0.24)]"
          >
            <p className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#64748B]">
              Navigation
            </p>
            <nav aria-label="Primary navigation" className="flex flex-col gap-0.5">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
                className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  pathname === "/"
                    ? "bg-[#0B1628] text-white"
                    : "text-[#0B1628]/85 hover:bg-[#0B1628]/6 hover:text-[#0B1628]"
                }`}
              >
                <span>Home</span>
                <span aria-hidden="true" className="text-[11px] opacity-60">
                  →
                </span>
              </Link>

              {INSTITUTIONAL_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? "bg-[#0B1628] text-white"
                        : "text-[#0B1628]/85 hover:bg-[#0B1628]/6 hover:text-[#0B1628]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[11px] opacity-60">
                      →
                    </span>
                  </Link>
                );
              })}

              <div className="my-2 h-[1px] bg-[#0B1628]/10" />

              <Link
                href="/contact"
                aria-current={pathname === "/contact" ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  pathname === "/contact"
                    ? "bg-[#0B1628] text-white"
                    : "text-[#0B1628] hover:bg-[#0B1628]/6"
                }`}
              >
                <span>Contact Us</span>
                <span aria-hidden="true" className="text-[11px] opacity-70">
                  ↗
                </span>
              </Link>

              <Link
                href="/accessibility"
                aria-current={pathname === "/accessibility" ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  pathname === "/accessibility"
                    ? "bg-[#0B1628] text-white"
                    : "text-[#475569] hover:bg-[#0B1628]/6 hover:text-[#0B1628]"
                }`}
              >
                <span>Accessibility Statement</span>
                <span aria-hidden="true" className="text-[11px] opacity-60">
                  →
                </span>
              </Link>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
