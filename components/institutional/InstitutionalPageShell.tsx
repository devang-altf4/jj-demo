"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { INSTITUTIONAL_NAV } from "@/content/institutional";

type HeroAlign = "top-left" | "center-left" | "bottom-left" | "top-right" | "bottom-right";

interface InstitutionalPageShellProps {
  eyebrow: string;
  title: string;
  lead: string;
  backgroundImage?: string;
  backgroundAlt?: string;
  /** Places the hero text cleanly in the open/calmest zone of each background photo */
  heroAlign?: HeroAlign;
  children: ReactNode;
}

export function InstitutionalPageShell({
  eyebrow,
  title,
  lead,
  backgroundImage,
  backgroundAlt = "",
  heroAlign = "center-left",
  children,
}: InstitutionalPageShellProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Live top scroll progress bar
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }

      // 2. Full-page background parallax zoom & subtle vertical drift on scroll
      if (bgLayerRef.current) {
        gsap.fromTo(
          bgLayerRef.current,
          { scale: 1.02, yPercent: 0 },
          {
            scale: 1.13,
            yPercent: -4,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
            },
          }
        );
      }

      // 3. Dramatic Hero Entrance Choreography
      const heroEls = root.querySelectorAll("[data-hero-anim]");
      if (heroEls.length > 0) {
        gsap.fromTo(
          heroEls,
          { y: 34, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: "expo.out",
            stagger: 0.1,
            clearProps: "transform",
          }
        );
      }

      const heroRule = root.querySelector("[data-hero-rule]");
      if (heroRule) {
        gsap.fromTo(
          heroRule,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 1.05, delay: 0.25, ease: "expo.out" }
        );
      }

      // 4. Scroll-triggered section & divider reveals
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 42, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      // 5. Scroll-triggered staggered card / row reveals
      root
        .querySelectorAll<HTMLElement>("[data-reveal-stagger]")
        .forEach((group) => {
          const items = Array.from(group.children) as HTMLElement[];
          if (items.length === 0) return;
          gsap.fromTo(
            items,
            { y: 38, autoAlpha: 0, scale: 0.98 },
            {
              y: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 0.72,
              stagger: Math.min(0.1, 0.42 / Math.max(1, items.length)),
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: group,
                start: "top 86%",
                once: true,
              },
            }
          );
        });

      // 6. Scroll-triggered expanding hairline dividers
      root.querySelectorAll<HTMLElement>("[data-reveal-line]").forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: {
              trigger: line,
              start: "top 90%",
              once: true,
            },
          }
        );
      });
    }, root);

    // Refresh ScrollTrigger cleanly after fonts/images settle
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [reducedMotion]);

  const heroPlacementClass =
    heroAlign === "top-left"
      ? "mt-6 mb-auto max-w-2xl"
      : heroAlign === "top-right"
        ? "mt-6 mb-auto lg:ml-auto lg:text-right max-w-2xl"
        : heroAlign === "bottom-left"
          ? "mt-auto mb-4 max-w-2xl"
          : heroAlign === "bottom-right"
            ? "mt-auto mb-4 lg:ml-auto lg:text-right max-w-2xl"
            : "my-auto max-w-3xl";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      ref={rootRef}
      data-page-shell="true"
      className="relative min-h-screen bg-[#0B1628] text-[#0B1628] focus:outline-none"
    >
      {/* Live 2px Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-white/15"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-white/90"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* FULL-PAGE FIXED IMMERSIVE DAYTIME ARCHITECTURAL BACKGROUND WITH OPTION 3 BALANCED CINEMATIC SCRIM */}
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B1628]"
        >
          <div
            ref={bgLayerRef}
            className="absolute -inset-6 will-change-transform"
          >
            <Image
              src={backgroundImage}
              alt={backgroundAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-100"
            />
          </div>

          {/* Option 3: Clean balanced ~42% deep-navy architectural scrim — zero boxed cards on hero, zero white glow, pure legible white typography */}
          <div
            data-page-scrim="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,22,40,0.48) 0%, rgba(11,22,40,0.36) 45%, rgba(11,22,40,0.52) 100%)",
            }}
          />
        </div>
      )}

      {/* CINEMATIC OPENING HERO HEADER — PURE CRISP WHITE TYPOGRAPHY POSITIONED IN PHOTO'S CLEANEST OPEN ZONE */}
      <section
        data-page-hero="true"
        className="relative z-10 flex min-h-[70vh] sm:min-h-[76vh] flex-col justify-between mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 pt-28 sm:pt-36 pb-12 sm:pb-16"
      >
        <div data-hero-anim="">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80 hover:text-white transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Home</span>
          </Link>
        </div>

        <div className={`py-8 space-y-5 ${heroPlacementClass}`}>
          <p
            data-hero-anim=""
            className="text-xs font-semibold uppercase tracking-[0.28em] text-white/80"
          >
            {eyebrow}
          </p>
          <h1
            data-hero-anim=""
            className="font-serif-display text-5xl sm:text-7xl font-normal tracking-[-0.02em] leading-[1.02] text-white"
          >
            {title}
          </h1>
          <p
            data-hero-anim=""
            className={`text-base sm:text-xl text-white/90 leading-relaxed max-w-2xl ${
              heroAlign === "top-right" || heroAlign === "bottom-right"
                ? "lg:ml-auto"
                : ""
            }`}
          >
            {lead}
          </p>
        </div>

        <div className="space-y-4">
          <div
            data-hero-rule=""
            className="h-[1px] w-full bg-gradient-to-r from-white/55 via-white/25 to-transparent"
          />
          <div
            data-hero-anim=""
            className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80"
          >
            <span>J&amp;J Equity Group</span>
            <span className="inline-flex items-center gap-2">
              <span>Scroll</span>
              <span aria-hidden="true">↓</span>
            </span>
          </div>
        </div>
      </section>

      {/* FOREGROUND FROSTED LIGHT GLASS CONTENT FLOWING OVER THE LIVE ARCHITECTURAL BACKGROUND */}
      <div
        data-page-content="true"
        className="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 pt-8 pb-24 sm:pb-32 space-y-24"
      >
        {children}
      </div>

      {/* LIGHT FROSTED GLASS INSTITUTIONAL FOOTER */}
      <footer
        data-page-footer="true"
        className="relative z-10 border-t border-[#0B1628]/12 bg-white/88 backdrop-blur-md"
      >
        <div className="mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 py-12 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Link href="/" data-brand-logo-link="true" className="inline-block">
              <BrandLogo inverted className="h-6 w-auto" />
            </Link>
            <p className="text-xs text-[#475569]">
              J&amp;J Equity Group · Servicing athletes &amp; companies from any
              state, any country.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.15em] text-[#334155]"
          >
            {INSTITUTIONAL_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#0B1628] transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="font-semibold text-[#0B1628] hover:text-[#334155] transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/accessibility"
              className="text-[#475569] hover:text-[#0B1628] transition-colors"
            >
              Accessibility
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
