"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { INSTITUTIONAL_NAV } from "@/content/institutional";

interface InstitutionalPageShellProps {
  eyebrow: string;
  title: string;
  lead: string;
  backgroundImage?: string;
  backgroundAlt?: string;
  children: ReactNode;
}

export function InstitutionalPageShell({
  eyebrow,
  title,
  lead,
  backgroundImage,
  backgroundAlt = "",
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

  return (
    <main ref={rootRef} className="relative min-h-screen bg-[#05080F] text-white">
      {/* Live 2px Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-white/10"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-white/85"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* FULL-PAGE FIXED IMMERSIVE DAYTIME ARCHITECTURAL BACKGROUND WITH SCROLL PARALLAX */}
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B1624]"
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

          {/* Balanced coastal daylight editorial scrim: preserves bright sunlit architecture clearly while keeping white hero typography effortlessly legible */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,12,22,0.56) 0%, rgba(6,12,22,0.34) 36%, rgba(6,12,22,0.44) 74%, rgba(6,12,22,0.68) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 78% 26%, rgba(6,12,22,0.06) 0%, rgba(6,12,22,0.52) 100%)",
            }}
          />
        </div>
      )}

      {/* CINEMATIC OPENING HERO HEADER */}
      <section className="relative z-10 flex min-h-[68vh] sm:min-h-[74vh] flex-col justify-between mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 pt-28 sm:pt-36 pb-12 sm:pb-16">
        <div data-hero-anim="">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-white/75 hover:text-white transition-colors [text-shadow:0_2px_12px_rgba(0,0,0,0.85)]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="my-auto py-10 space-y-5 max-w-3xl">
          <p
            data-hero-anim=""
            className="text-xs font-semibold uppercase tracking-[0.28em] text-white/80 [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]"
          >
            {eyebrow}
          </p>
          <h1
            data-hero-anim=""
            className="font-serif-display text-5xl sm:text-7xl font-normal tracking-[-0.02em] leading-[1.02] text-white [text-shadow:0_6px_32px_rgba(0,0,0,0.85)]"
          >
            {title}
          </h1>
          <p
            data-hero-anim=""
            className="text-base sm:text-xl text-white/90 leading-relaxed max-w-2xl [text-shadow:0_2px_18px_rgba(0,0,0,0.88)]"
          >
            {lead}
          </p>
        </div>

        <div className="space-y-4">
          <div
            data-hero-rule=""
            className="h-[1px] w-full bg-gradient-to-r from-white/55 via-white/20 to-transparent"
          />
          <div
            data-hero-anim=""
            className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-white/70 [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]"
          >
            <span>J&amp;J Equity Group</span>
            <span className="inline-flex items-center gap-2">
              <span>Scroll</span>
              <span aria-hidden="true">↓</span>
            </span>
          </div>
        </div>
      </section>

      {/* FOREGROUND GLASS CONTENT FLOWING OVER THE LIVE ARCHITECTURAL BACKGROUND */}
      <div className="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 pt-8 pb-24 sm:pb-32 space-y-24">
        {children}
      </div>

      {/* TRANSLUCENT GLASS INSTITUTIONAL FOOTER */}
      <footer className="relative z-10 border-t border-white/15 bg-[#04070D]/80 backdrop-blur-md">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14 py-12 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Link href="/" className="inline-block">
              <BrandLogo className="h-6 w-auto" />
            </Link>
            <p className="text-xs text-white/55">
              J&amp;J Equity Group · Servicing athletes &amp; companies from any
              state, any country.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.16em] text-white/70"
          >
            {INSTITUTIONAL_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="text-white hover:text-white/80 transition-colors"
            >
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
