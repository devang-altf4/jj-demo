"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MiamiFilmCanvas } from "@/components/kaseya/MiamiFilmCanvas";
import { NightRooftopPie } from "@/components/kaseya/NightRooftopPie";
import { NIGHT_MEDIA, type RooftopNavSlice } from "@/content/institutional";
import { computeNightStageRect } from "@/lib/nightStageGeometry";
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
  const [oceanCtaPos, setOceanCtaPos] = useState<{
    useOcean: boolean;
    x: number;
    y: number;
    hasLightBottomMargin: boolean;
  }>({ useOcean: false, x: 0, y: 0, hasLightBottomMargin: false });

  useEffect(() => {
    if (!isHydrated) return;
    const updateOceanLayout = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const rect = computeNightStageRect(vw, vh, 1);
      const pieRight = rect.roofCx + rect.roofDiam * 0.5;
      // Leave room for the right-edge Accessibility pill (48px + subtle breathing gap)
      const a11yLeft = vw - 56;
      const oceanGap = a11yLeft - pieRight;
      // Only treat the bottom edge as a light margin when the drawn aerial canvas ends ABOVE
      // the bottom of the viewport (tall portrait mobile). On wide 16:9 / ultrawide desktops,
      // rect.dy + rect.dh >= vh so the bottom edge is ALWAYS over dark ocean/trees.
      const hasLightBottomMargin = rect.dy + rect.dh < vh - 24;
      if (oceanGap >= 200) {
        setOceanCtaPos({
          useOcean: true,
          x: pieRight + oceanGap * 0.5,
          y: rect.roofCy,
          hasLightBottomMargin,
        });
      } else {
        setOceanCtaPos({
          useOcean: false,
          x: 0,
          y: 0,
          hasLightBottomMargin,
        });
      }
    };
    updateOceanLayout();
    window.addEventListener("resize", updateOceanLayout, { passive: true });
    return () => window.removeEventListener("resize", updateOceanLayout);
  }, [isHydrated]);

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

  // High-visibility luminous white glow whenever the bottom edge sits over aerial water/trees (all desktops, including 16:9 Chrome & ultrawide);
  // crisp dark ink ONLY when tall portrait mobile exposes the light #F4F7FA bottom margin.
  const bottomLabelTone = oceanCtaPos.hasLightBottomMargin
    ? "text-[#0B1628]"
    : "text-white [text-shadow:0_0_12px_rgba(255,255,255,0.78),0_1px_8px_rgba(11,22,40,0.95),0_0_22px_rgba(11,22,40,0.75)]";

  return (
    <div
      ref={runwayRef}
      id="night-hero"
      aria-label="J&J Equity Group — Daytime Scroll Experience"
      className="relative min-h-[300vh] sm:min-h-[360vh] w-full bg-[#F4F7FA] text-[#0B1628] select-none"
    >
      {/* Ultra-thin top scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-[#0B1628]/10"
      >
        <div
          ref={topProgressRef}
          className="h-full w-full origin-left bg-[#0B1628]/85"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* 1. Fixed Full-Bleed Daytime Aerial Film Canvas (100% vivid untouched sunlit footage — zero white fog curtains!) */}
      <div className="fixed top-0 left-0 z-0 w-full h-screen supports-[height:100lvh]:h-[100lvh] overflow-hidden bg-[#F4F7FA]">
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
      </div>

      {/* 2. Opening State Scroll Cue (Visible ONLY at top over sparkling turquoise bay, fades immediately on scroll) */}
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
          } focus-ring inline-flex flex-col items-center gap-2.5 bg-transparent text-xs font-semibold uppercase tracking-[0.26em] text-white hover:text-white/90 transition-colors cursor-pointer`}
        >
          <span>Scroll to Explore</span>
          <span
            aria-hidden="true"
            className="h-9 w-[1px] bg-gradient-to-b from-white via-white/80 to-transparent animate-pulse"
          />
        </button>
      </div>

      {/* 3. Dead-Center Light-Mode Frosted Glass Circular Rooftop Pie Chart + JJ Medallion */}
      {isHydrated && (
        <NightRooftopPie
          reveal={pieReveal}
          interactive={pieInteractive}
          onHoverSlice={setHoveredSlice}
        />
      )}

      {/* 4A. Ocean-Center Contact Us CTA on Desktop (centered horizontally between Real Estate rim & Accessibility pill) */}
      {oceanCtaPos.useOcean && (
        <div
          data-hero-ocean-cta="true"
          className="pointer-events-none fixed z-30"
          style={{
            left: `${oceanCtaPos.x.toFixed(1)}px`,
            top: `${oceanCtaPos.y.toFixed(1)}px`,
            opacity: pieReveal,
            transform: `translate(-50%, calc(-50% + ${((1 - pieReveal) * 12).toFixed(1)}px))`,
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
            } focus-ring group inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-white/95 border border-white px-8 xl:px-10 py-3.5 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#0B1628] hover:bg-[#0B1628] hover:text-white hover:border-[#0B1628] transition-all duration-200 shadow-[0_14px_38px_rgba(11,22,40,0.3)]`}
          >
            <span>Contact Us</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>
        </div>
      )}

      {/* 4B. Bottom Center Status Dock (+ Contact Us CTA on narrow/portrait mobile where ocean gap is small) */}
      <div
        data-hero-cta-dock="true"
        className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-7 z-30 flex flex-col items-center justify-center gap-2.5 px-4 text-center"
        style={{
          opacity: pieReveal,
          transform: `translateY(${((1 - pieReveal) * 12).toFixed(1)}px)`,
          transition: atFinalFrame
            ? "opacity 850ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) 180ms"
            : "opacity 220ms ease-in, transform 220ms ease-in",
        }}
      >
        {!oceanCtaPos.useOcean && (
          <Link
            href="/contact"
            data-hero-contact-cta="true"
            tabIndex={pieInteractive ? 0 : -1}
            className={`${
              pieInteractive ? "pointer-events-auto" : "pointer-events-none"
            } focus-ring group inline-flex items-center gap-3 rounded-full bg-white/95 border border-white px-9 sm:px-11 py-3 sm:py-3.5 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#0B1628] hover:bg-[#0B1628] hover:text-white hover:border-[#0B1628] transition-all duration-200 shadow-[0_12px_34px_rgba(11,22,40,0.22)]`}
          >
            <span>Contact Us</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>
        )}

        <p
          aria-live="polite"
          className={`min-h-[18px] text-[11px] sm:text-xs font-semibold tracking-[0.14em] ${bottomLabelTone}`}
        >
          {hoveredSlice
            ? hoveredSlice.tagline
            : "Select any section on the platform to explore"}
        </p>
      </div>

      {/* Quiet corner Skyline return once landed on the rooftop */}
      <div
        className="fixed bottom-6 sm:bottom-7 left-5 sm:left-10 z-30 hidden sm:block"
        style={{ opacity: pieReveal }}
      >
        <button
          type="button"
          data-hero-return-btn="true"
          onClick={scrollToSkyline}
          tabIndex={pieInteractive ? 0 : -1}
          className={`${
            pieInteractive ? "pointer-events-auto" : "pointer-events-none"
          } focus-ring bg-transparent text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] ${bottomLabelTone} hover:opacity-85 transition-opacity cursor-pointer`}
        >
          ↑ Skyline View
        </button>
      </div>

      {/* Quiet corner Accessibility Statement link once landed on the rooftop */}
      <div
        className="fixed bottom-6 sm:bottom-7 right-5 sm:right-10 z-30 hidden sm:block"
        style={{ opacity: pieReveal }}
      >
        <Link
          href="/accessibility"
          data-hero-return-btn="true"
          tabIndex={pieInteractive ? 0 : -1}
          className={`${
            pieInteractive ? "pointer-events-auto" : "pointer-events-none"
          } focus-ring bg-transparent text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] ${bottomLabelTone} hover:opacity-85 transition-opacity`}
        >
          Accessibility
        </Link>
      </div>
    </div>
  );
}
