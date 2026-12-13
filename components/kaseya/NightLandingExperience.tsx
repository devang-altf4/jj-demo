"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MiamiFilmCanvas } from "@/components/kaseya/MiamiFilmCanvas";
import { NightRooftopPie } from "@/components/kaseya/NightRooftopPie";
import { NIGHT_MEDIA, type RooftopNavSlice } from "@/content/institutional";
import { useReducedMotion } from "@/lib/useReducedMotion";

function noopSubscribe(): () => void {
  return () => {};
}

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

/**
 * Reversed Night-Mode Scroll-Driven Experience:
 * 1. After the fullscreen executive handshake clears, lands cleanly at scrollY = 0 on the wide
 *    illuminated Miami night skyline (NO auto-play video).
 * 2. Exactly 2–3 gentle scrolls (260vh total runway) scrub smoothly through the 99 night-mode
 *    aerial frames directly down onto the dead-center 90° glowing circular rooftop.
 * 3. At the bottom of the short scroll, the plain circular night pie chart, center JJ emblem,
 *    and centered CONTACT US CTA reveal cleanly on the rooftop and link to separate pages.
 */
export function NightLandingExperience() {
  const isHydrated = useIsHydrated();
  const reducedMotion = useReducedMotion();

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef<number>(0);
  const smoothedProgressRef = useRef<number>(0);
  const topProgressRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);

  const [cueInteractive, setCueInteractive] = useState<boolean>(true);
  const [atFinalFrame, setAtFinalFrame] = useState<boolean>(false);
  const [hoveredSlice, setHoveredSlice] = useState<RooftopNavSlice | null>(null);

  useEffect(() => {
    if (!isHydrated) return;

    if (reducedMotion) {
      targetProgressRef.current = 1;
      smoothedProgressRef.current = 1;
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = "0";
      }
      const id = requestAnimationFrame(() => {
        setCueInteractive(false);
        setAtFinalFrame(true);
      });
      return () => cancelAnimationFrame(id);
    }

    // Always start cleanly at the top (night skyline) on fresh mount / return from sub-pages
    window.scrollTo({ top: 0, behavior: "instant" });
    targetProgressRef.current = 0;
    smoothedProgressRef.current = 0;
    let lastCueInteractive = true;
    const resetId = requestAnimationFrame(() => {
      setCueInteractive(true);
      setAtFinalFrame(false);
    });

    // Zero React setState calls on normal scroll ticks -> eliminates 120Hz React reconciliations on iPhone!
    const updateFromScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const maxScroll = Math.max(1, runway.scrollHeight - window.innerHeight);
      const raw = (window.scrollY - runway.offsetTop) / maxScroll;
      const p = Math.max(0, Math.min(1, raw));
      targetProgressRef.current = p;

      if (topProgressRef.current) {
        topProgressRef.current.style.transform = `scaleX(${p})`;
      }

      const cueOpacity = Math.max(0, Math.min(1, 1 - p / 0.12));
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = String(cueOpacity);
        scrollCueRef.current.style.transform = `translate3d(0, ${((1 - cueOpacity) * 10).toFixed(1)}px, 0)`;
      }

      const shouldBeInteractive = cueOpacity > 0.5;
      if (shouldBeInteractive !== lastCueInteractive) {
        lastCueInteractive = shouldBeInteractive;
        setCueInteractive(shouldBeInteractive);
      }

      if (p < 0.96) {
        setAtFinalFrame((prev) => (prev ? false : prev));
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      cancelAnimationFrame(resetId);
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, [isHydrated, reducedMotion]);

  const scrollToRooftop = () => {
    const runway = runwayRef.current;
    if (!runway) return;
    const maxScroll = Math.max(1, runway.scrollHeight - window.innerHeight);
    window.scrollTo({ top: runway.offsetTop + maxScroll, behavior: "smooth" });
  };

  const scrollToSkyline = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Pie chart ONLY fades in slowly AFTER full scroll settles onto the exact final rooftop frame!
  const showPie = atFinalFrame || reducedMotion;
  const pieReveal = showPie ? 1 : 0;
  const pieInteractive = showPie;

  return (
    <div
      ref={runwayRef}
      id="night-hero"
      aria-label="J&J Equity Group — Night Scroll Experience"
      className="relative min-h-[300vh] sm:min-h-[360vh] w-full bg-[#05080F] text-white select-none"
    >
      {/* Ultra-thin top scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-white/10"
      >
        <div
          ref={topProgressRef}
          className="h-full w-full origin-left bg-white/85"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* 1. Fixed Full-Bleed Night-Mode Aerial Film Canvas (Scrolls 0..1: Night Miami Skyline -> Dead-Center 90° Rooftop) */}
      <div className="fixed top-0 left-0 z-0 w-full h-screen supports-[height:100lvh]:h-[100lvh] overflow-hidden bg-[#05080F]">
        {isHydrated && (
          <MiamiFilmCanvas
            targetProgressRef={targetProgressRef}
            smoothedProgressRef={smoothedProgressRef}
            frameCount={NIGHT_MEDIA.frameCount}
            frameFolder={NIGHT_MEDIA.frameFolder}
            mobileFrameCount={NIGHT_MEDIA.mobileFrameCount}
            mobileFrameFolder={NIGHT_MEDIA.mobileFrameFolder}
            reducedMotion={reducedMotion}
            directMapping
            fitCircumference
            onAtFinalFrameChange={setAtFinalFrame}
          />
        )}

        {/* Subtle ambient vignette: stays airy over sunlit daytime Miami skyline, softly frames the rooftop dial on arrival */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(5,8,15,0) 36%, rgba(4,7,14,0.42) 100%)",
            opacity: 0.14 + pieReveal * 0.55,
          }}
        />
        {/* Subtle bottom edge gradient so white Scroll Cue & CTA tagline stay razor-readable over sunlit bay water */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#04070D]/65 via-[#04070D]/22 to-transparent"
        />
      </div>

      {/* 2. Opening State Scroll Cue (Visible ONLY at top over wide Miami night skyline, fades immediately on scroll) */}
      <div
        ref={scrollCueRef}
        data-scroll-cue="true"
        className="pointer-events-none fixed inset-x-0 bottom-8 sm:bottom-10 z-30 flex flex-col items-center justify-center gap-3 px-4 text-center"
        style={{
          opacity: reducedMotion ? 0 : 1,
          transform: "translate3d(0, 0px, 0)",
        }}
      >
        <button
          type="button"
          onClick={scrollToRooftop}
          tabIndex={cueInteractive ? 0 : -1}
          className={`${
            cueInteractive ? "pointer-events-auto" : "pointer-events-none"
          } focus-ring inline-flex flex-col items-center gap-2.5 bg-transparent text-xs font-medium uppercase tracking-[0.26em] text-white/90 hover:text-white transition-colors cursor-pointer [text-shadow:0_2px_14px_rgba(0,0,0,0.95)]`}
        >
          <span>Scroll to Explore</span>
          <span
            aria-hidden="true"
            className="h-9 w-[1px] bg-gradient-to-b from-white via-white/70 to-transparent animate-pulse"
          />
        </button>
      </div>

      {/* 3. Dead-Center Plain Circular Night Rooftop Pie Chart + JJ Medallion (Reveals at end of the 2–3 scrolls) */}
      {isHydrated && (
        <NightRooftopPie
          reveal={pieReveal}
          interactive={pieInteractive}
          onHoverSlice={setHoveredSlice}
        />
      )}

      {/* 4. Dead-Center Bottom CTA Dock (Slowly fades in after final rooftop frame settles) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-30 flex flex-col items-center justify-center gap-2.5 px-4 text-center"
        style={{
          opacity: pieReveal,
          transform: `translateY(${((1 - pieReveal) * 12).toFixed(1)}px)`,
          transition: atFinalFrame
            ? "opacity 850ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) 180ms"
            : "opacity 220ms ease-in, transform 220ms ease-in",
        }}
      >
        <Link
          href="/contact"
          data-hero-contact-cta="true"
          tabIndex={pieInteractive ? 0 : -1}
          className={`${
            pieInteractive ? "pointer-events-auto" : "pointer-events-none"
          } focus-ring group inline-flex items-center gap-3 rounded-full bg-white/95 border border-white px-9 sm:px-11 py-3 sm:py-3.5 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#060B14] hover:bg-transparent hover:text-white transition-all duration-200 shadow-[0_10px_34px_rgba(0,0,0,0.65),0_0_24px_rgba(255,255,255,0.18)]`}
        >
          <span>Contact Us</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </Link>

        <p
          aria-live="polite"
          className="h-4 text-[11px] font-medium tracking-[0.14em] text-white/75 [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]"
        >
          {hoveredSlice
            ? hoveredSlice.tagline
            : "Select any section on the platform to explore"}
        </p>
      </div>

      {/* Quiet corner Skyline return once landed on the rooftop */}
      <div
        className="fixed bottom-6 left-5 sm:left-10 z-30 hidden sm:block"
        style={{ opacity: pieReveal }}
      >
        <button
          type="button"
          onClick={scrollToSkyline}
          tabIndex={pieInteractive ? 0 : -1}
          className={`${
            pieInteractive ? "pointer-events-auto" : "pointer-events-none"
          } focus-ring bg-transparent text-[11px] font-medium uppercase tracking-[0.18em] text-white/60 hover:text-white transition-colors cursor-pointer [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]`}
        >
          ↑ Skyline View
        </button>
      </div>
    </div>
  );
}
