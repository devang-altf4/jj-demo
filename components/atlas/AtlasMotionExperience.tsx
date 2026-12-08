"use client";

import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import {
  ATLAS_MEDIA,
  COMPLIANCE_DISCLOSURES,
  ILLUSTRATIVE_ESTIMATOR,
  PLACEHOLDER_FIGURES,
  computeIllustrativeLumpSum,
  formatCurrency,
  type TrackId,
} from "@/content/figures";
import { Atlas3DAssembly } from "@/components/atlas/Atlas3DAssembly";
import { BrandLogo } from "@/components/ui/BrandLogo";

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

function subscribeDesktopMedia(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 768px)").matches;
}

const PROCESS_STAGES = [
  {
    code: "01",
    word: "ACQUIRE",
    anchor: "acquire",
    progressTarget: 0.4,
    layerIdx: 1,
    tag: "DIRECT REAL ESTATE",
    copy: `We acquire residential and commercial properties directly with internal capital—delivering indicative buyout terms in ${PLACEHOLDER_FIGURES.offerHours} hours without lender delays.`,
  },
  {
    code: "02",
    word: "UNDERWRITE",
    anchor: "underwrite",
    progressTarget: 0.51,
    layerIdx: 2,
    tag: "TRANSPARENT ANALYSIS",
    copy: `Every parcel and annuity stream is exploded, inspected, and priced from our Miami principal desk—closing real estate transfers in as little as ${PLACEHOLDER_FIGURES.closeDays} days.`,
  },
  {
    code: "03",
    word: "COMPRESS",
    anchor: "compress",
    progressTarget: 0.62,
    layerIdx: 4,
    tag: "STRUCTURED SETTLEMENTS",
    copy: "Multi-decade structured settlement and annuity payments compress into one lump sum with clear discount-rate disclosure under state SSPAs and IRC §5891.",
  },
  {
    code: "04",
    word: "FUND",
    anchor: "fund",
    progressTarget: 0.72,
    layerIdx: 5,
    tag: "COURT-APPROVED CAPITAL",
    copy: "Following judicial review or title clearance, single lump-sum disbursements and acquisition closings wire directly from J&J Equity Group reserves on your timeline.",
  },
] as const;

export function AtlasMotionExperience() {
  const reducedMotion = useReducedMotion();
  const isHydrated = useIsHydrated();
  const isDesktop = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    () => false
  );
  const { scrollTo } = useSmoothScroll();

  const [monthly, setMonthly] = useState<number>(
    ILLUSTRATIVE_ESTIMATOR.defaultMonthly
  );
  const [years, setYears] = useState<number>(ILLUSTRATIVE_ESTIMATOR.defaultYears);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [hudMode, setHudMode] = useState<
    "intro" | "curtain" | "process" | "ecosystem" | "finale"
  >("intro");
  const [selectedLayerIdx, setSelectedLayerIdx] = useState<number | null>(1);
  const [pulseSignal, setPulseSignal] = useState<number>(0);

  const worldRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number>(0);
  const scrollThumbRef = useRef<HTMLDivElement | null>(null);
  const skylineLayerRef = useRef<HTMLDivElement | null>(null);
  const monolithLayerRef = useRef<HTMLDivElement | null>(null);
  const topoLayerRef = useRef<SVGSVGElement | null>(null);

  const totalPayments = years * 12;
  const illustrativeLumpSum = useMemo(
    () => computeIllustrativeLumpSum(monthly, years),
    [monthly, years]
  );

  // Sync orb badge notification when compression completes
  const notifyInquiry = useCallback(
    (track: TrackId, note?: string) => {
      try {
        window.dispatchEvent(
          new CustomEvent("jj_select_inquiry", {
            detail: { track, prefillNote: note },
          })
        );
      } catch {
        // Ignore dispatch errors
      }
      scrollTo("#contact", { offset: -64, duration: 1.1 });
    },
    [scrollTo]
  );

  useLayoutEffect(() => {
    if (!isHydrated || reducedMotion || !worldRef.current) return;
    const world = worldRef.current;

    const ctx = gsap.context(() => {
      let prevMode: typeof hudMode = "intro";
      let prevStage = 0;

      const st = ScrollTrigger.create({
        id: "atlas-world",
        trigger: world,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          if (scrollThumbRef.current) {
            scrollThumbRef.current.style.transform = `translateY(${p * 78}vh)`;
          }

          // Crossfade Google Flow Skyline Video (curtain 16-35% AND finale 85-100%)
          if (skylineLayerRef.current) {
            const curtainReveal = gsap.utils.clamp(0, 1, (p - 0.14) / 0.1);
            const curtainFadeOut = 1 - gsap.utils.clamp(0, 1, (p - 0.31) / 0.08);
            const finaleReveal = gsap.utils.clamp(0, 1, (p - 0.85) / 0.08);
            const skyAlpha = Math.max(
              curtainReveal * curtainFadeOut * 0.92,
              finaleReveal * 0.94
            );
            skylineLayerRef.current.style.opacity = String(skyAlpha);
          }

          // Monolith dusk atmospheric breath behind exploded 3D CAD
          if (monolithLayerRef.current) {
            const mIn = gsap.utils.clamp(0, 1, (p - 0.34) / 0.08);
            const mOut = 1 - gsap.utils.clamp(0, 1, (p - 0.68) / 0.08);
            monolithLayerRef.current.style.opacity = String(mIn * mOut * 0.22);
          }

          // Topographic contours in Ecosystem phase
          if (topoLayerRef.current) {
            const tIn = gsap.utils.clamp(0, 1, (p - 0.7) / 0.08);
            const tOut = 1 - gsap.utils.clamp(0, 1, (p - 0.84) / 0.06);
            topoLayerRef.current.style.opacity = String(tIn * tOut * 0.42);
          }

          const nextMode: typeof hudMode =
            p < 0.17
              ? "intro"
              : p < 0.35
                ? "curtain"
                : p < 0.72
                  ? "process"
                  : p < 0.85
                    ? "ecosystem"
                    : "finale";
          if (nextMode !== prevMode) {
            prevMode = nextMode;
            setHudMode(nextMode);
          }

          const nextStage =
            p < 0.44 ? 0 : p < 0.54 ? 1 : p < 0.64 ? 2 : 3;
          if (nextStage !== prevStage) {
            prevStage = nextStage;
            setActiveStageIdx(nextStage);
            setSelectedLayerIdx(PROCESS_STAGES[nextStage]?.layerIdx ?? null);
          }
        },
      });

      return () => {
        st.kill(true);
      };
    }, world);

    return () => {
      ctx.revert();
      ScrollTrigger.getById("atlas-world")?.kill(true);
    };
  }, [isHydrated, reducedMotion]);

  const jumpToProgress = (targetP: number) => {
    const world = worldRef.current;
    if (!world) return;
    const maxScroll = Math.max(1, world.scrollHeight - window.innerHeight);
    const targetY = world.offsetTop + maxScroll * targetP;
    scrollTo(targetY, { duration: 1.25 });
    setPulseSignal((s) => s + 1);
  };

  const handleMonthlyChange = (val: number) => {
    const clamped = Math.max(
      ILLUSTRATIVE_ESTIMATOR.minMonthly,
      Math.min(
        ILLUSTRATIVE_ESTIMATOR.maxMonthly,
        Number.isFinite(val) ? val : ILLUSTRATIVE_ESTIMATOR.defaultMonthly
      )
    );
    setMonthly(clamped);
    setPulseSignal((s) => s + 1);
  };

  const handleYearsChange = (val: number) => {
    const clamped = Math.max(
      ILLUSTRATIVE_ESTIMATOR.minYears,
      Math.min(
        ILLUSTRATIVE_ESTIMATOR.maxYears,
        Math.round(Number.isFinite(val) ? val : ILLUSTRATIVE_ESTIMATOR.defaultYears)
      )
    );
    setYears(clamped);
    setPulseSignal((s) => s + 1);
  };

  const activeStage = PROCESS_STAGES[activeStageIdx] ?? PROCESS_STAGES[0];
  const monthlyPct = Math.round(
    ((monthly - ILLUSTRATIVE_ESTIMATOR.minMonthly) /
      (ILLUSTRATIVE_ESTIMATOR.maxMonthly - ILLUSTRATIVE_ESTIMATOR.minMonthly)) *
      100
  );
  const yearsPct = Math.round(
    ((years - ILLUSTRATIVE_ESTIMATOR.minYears) /
      (ILLUSTRATIVE_ESTIMATOR.maxYears - ILLUSTRATIVE_ESTIMATOR.minYears)) *
      100
  );

  const stageCompression =
    hudMode === "process" && activeStageIdx >= 2
      ? Math.min(1, (activeStageIdx - 1) * 0.48)
      : 0;

  return (
    <div
      ref={worldRef}
      aria-label="J&J Equity Group Continuous 3D Experience"
      className="relative bg-[#111211] text-[#F4F1E6] selection:bg-[#C5A059]/30"
    >
      {/* =================================================================== */}
      {/* 1. FIXED CONTINUOUS 3D STAGE + GOOGLE FLOW ATMOSPHERE (NO HARD CUTS) */}
      {/* =================================================================== */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#111211]">
        {/* Google Flow Clip A: Painterly Golden-Hour Miami & Kaseya Center Sky */}
        <div
          ref={skylineLayerRef}
          style={{ opacity: reducedMotion ? 0.45 : 0 }}
          className="absolute inset-0 transition-opacity duration-200"
        >
          {reducedMotion ? (
            <Image
              src={ATLAS_MEDIA.skylinePoster}
              alt="Golden hour dusk atmosphere overlooking Downtown Miami and Kaseya Center"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          ) : (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={ATLAS_MEDIA.skylinePoster}
              className="h-full w-full object-cover"
            >
              <source src={ATLAS_MEDIA.skylineLoop} type="video/mp4" />
            </video>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#111211]/55 via-transparent to-[#111211]/70"
          />
        </div>

        {/* Google Flow Clip B: Twilight Glass Monolith Texture */}
        <div ref={monolithLayerRef} style={{ opacity: 0 }} className="absolute inset-0">
          <Image
            src={ATLAS_MEDIA.monolithPoster}
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
          {!reducedMotion && (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={ATLAS_MEDIA.monolithPoster}
              className="h-full w-full object-cover"
            >
              <source src={ATLAS_MEDIA.monolithLoop} type="video/mp4" />
            </video>
          )}
        </div>

        {/* Procedural Topographic Biscayne Contour SVG (Ecosystem chapter) */}
        <svg
          ref={topoLayerRef}
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          style={{ opacity: 0 }}
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g fill="none" stroke="#F4F1E6" strokeOpacity="0.16" strokeWidth="1">
            <path d="M-80 240 Q 260 120 620 260 T 1520 190" />
            <path d="M-80 310 Q 320 180 690 340 T 1520 280" />
            <path d="M-80 410 Q 390 270 760 440 T 1520 390" />
            <path d="M-80 540 Q 410 420 820 580 T 1520 510" />
            <path d="M-80 680 Q 450 560 880 710 T 1520 640" />
            <circle cx="720" cy="450" r="240" />
            <circle cx="720" cy="450" r="360" />
            <circle cx="720" cy="450" r="510" />
          </g>
        </svg>

        {/* Continuous Lusion-Style Exploded 3D Architectural Capital WebGL Stage */}
        {isHydrated && (
          <div className="pointer-events-auto absolute inset-0 z-10">
            <Atlas3DAssembly
              progressRef={progressRef}
              ringCount={totalPayments}
              compressionRatio={stageCompression}
              selectedLayerIdx={selectedLayerIdx}
              pulseSignal={pulseSignal}
              compact={!isDesktop}
              reducedMotion={reducedMotion}
              onLayerClick={(layerIdx) => {
                if (layerIdx !== null) {
                  setSelectedLayerIdx(layerIdx);
                }
                setPulseSignal((s) => s + 1);
              }}
            />
          </div>
        )}
      </div>

      {/* Persistent Architectural 24-Column Subtle Hairline Grid + Right Scroll Thumb */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-6 border-x border-[#F4F1E6]/[0.06]">
          <div className="border-r border-[#F4F1E6]/[0.06]" />
          <div className="border-r border-[#F4F1E6]/[0.06]" />
          <div className="border-r border-[#F4F1E6]/[0.06]" />
          <div className="border-r border-[#F4F1E6]/[0.06]" />
          <div className="border-r border-[#F4F1E6]/[0.06]" />
          <div />
        </div>
        <div className="absolute right-0 top-16 bottom-6 w-[4px] bg-[#F4F1E6]/10 hidden md:block">
          <div
            ref={scrollThumbRef}
            className="w-full h-24 bg-[#F4F1E6] transition-transform duration-75"
          />
        </div>
      </div>

      {/* Sticky 4-Stage Process HUD overlay (active cleanly during 35%..72% continuous scrub) */}
      {isHydrated && !reducedMotion && hudMode === "process" && (
        <div
          id="atlas-process"
          className="pointer-events-none fixed inset-0 z-20 mx-auto flex max-w-[1440px] flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 sm:pt-28 pb-6"
        >
          {/* Top AtlasMotion Chapter Counter + Clickable Dots */}
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="pointer-events-auto flex items-start gap-8 sm:gap-14">
              <div className="space-y-3">
                <span className="font-serif-display text-3xl sm:text-4xl text-[#F4F1E6] tabular-nums">
                  {activeStage.code}
                </span>
                <div
                  className="flex items-center gap-3"
                  role="tablist"
                  aria-label="Capital process phases"
                >
                  {PROCESS_STAGES.map((st, idx) => {
                    const active = idx === activeStageIdx;
                    return (
                      <button
                        key={st.code}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Jump to ${st.code} ${st.word}`}
                        onClick={() => jumpToProgress(st.progressTarget)}
                        className={`focus-ring h-2.5 w-2.5 rounded-full border transition-all cursor-pointer ${
                          active
                            ? "bg-[#DFBE78] border-[#DFBE78] scale-125"
                            : "bg-transparent border-[#F4F1E6]/60 hover:border-[#DFBE78]"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block font-serif-display text-xl sm:text-2xl text-[#F4F1E6]">
                  — Our Process
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059]">
                  {activeStage.tag}
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-4 text-[10px] uppercase tracking-[0.18em] text-[#F4F1E6]/72">
              <span className="hidden sm:inline">Drag 3D assembly to orbit</span>
              <button
                type="button"
                onClick={() => setPulseSignal((s) => s + 1)}
                className="focus-ring border-b border-[#C5A059]/75 pb-0.5 text-[#DFBE78] hover:text-[#F4F1E6] cursor-pointer"
              >
                Pulse CAD
              </button>
            </div>
          </div>

          {/* Center Split: Left Swiss Copy + Right Inline Settlement Estimator */}
          <div className="my-auto grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-sm sm:text-base text-[#F4F1E6]/90 leading-relaxed [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] max-w-xs">
                {activeStage.copy}
              </p>
              <button
                type="button"
                onClick={() =>
                  notifyInquiry(
                    activeStageIdx <= 1 ? "real_estate" : "settlement"
                  )
                }
                className="focus-ring pointer-events-auto inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#DFBE78] hover:text-[#F4F1E6] cursor-pointer"
              >
                <span>Inquire about {activeStage.word.toLowerCase()}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="lg:col-span-4 hidden lg:block" />

            {/* Right Column Live 3D Settlement Ring Mutator (unboxed, visible in 03 COMPRESS) */}
            {activeStageIdx === 2 && (
              <div className="lg:col-span-4 pointer-events-auto justify-self-end w-full max-w-xs space-y-4 bg-transparent pl-5 border-l border-[#C5A059]/60 [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A059]">
                    Illustrative Estimator
                  </span>
                  <span className="text-[10px] tabular-nums text-[#F4F1E6]/75">
                    {totalPayments} Payouts
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="atlas-monthly"
                      className="block text-[9px] uppercase tracking-[0.16em] text-[#F4F1E6]/70 mb-1"
                    >
                      Monthly ($)
                    </label>
                    <input
                      id="atlas-monthly"
                      type="number"
                      min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                      max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                      step={50}
                      value={monthly}
                      onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                      className="focus-ring w-full border-0 border-b border-white/30 bg-transparent px-0 py-1 text-sm tabular-nums text-[#F4F1E6] focus:border-[#C5A059]"
                    />
                    <input
                      aria-label="Atlas Monthly Slider"
                      type="range"
                      min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                      max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                      step={50}
                      value={monthly}
                      onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                      style={{ ["--slider-pct" as string]: `${monthlyPct}%` }}
                      className="gold-slider mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="atlas-years"
                      className="block text-[9px] uppercase tracking-[0.16em] text-[#F4F1E6]/70 mb-1"
                    >
                      Years
                    </label>
                    <input
                      id="atlas-years"
                      type="number"
                      min={ILLUSTRATIVE_ESTIMATOR.minYears}
                      max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                      step={1}
                      value={years}
                      onChange={(e) => handleYearsChange(Number(e.target.value))}
                      className="focus-ring w-full border-0 border-b border-white/30 bg-transparent px-0 py-1 text-sm tabular-nums text-[#F4F1E6] focus:border-[#C5A059]"
                    />
                    <input
                      aria-label="Atlas Years Slider"
                      type="range"
                      min={ILLUSTRATIVE_ESTIMATOR.minYears}
                      max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                      step={1}
                      value={years}
                      onChange={(e) => handleYearsChange(Number(e.target.value))}
                      style={{ ["--slider-pct" as string]: `${yearsPct}%` }}
                      className="gold-slider mt-1"
                    />
                  </div>
                </div>

                <div className="pt-1 flex items-baseline justify-between gap-2 border-t border-white/15">
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.14em] text-[#C5A059]">
                      Illustrative only — not an offer
                    </span>
                    <span className="font-serif-display text-2xl text-[#DFBE78] tabular-nums">
                      {formatCurrency(illustrativeLumpSum)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      notifyInquiry(
                        "settlement",
                        `Illustrative settlement estimate: ${formatCurrency(monthly)}/mo for ${years} years.`
                      )
                    }
                    className="focus-ring text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F4F1E6] hover:text-[#DFBE78] border-b border-white/40 pb-0.5 cursor-pointer"
                  >
                    Quote →
                  </button>
                </div>
                <p className="text-[9px] leading-snug text-[#F4F1E6]/65">
                  Subject to state SSPA &amp; IRC §5891 court approval.
                </p>
              </div>
            )}
          </div>

          {/* Bottom Monumental Edge-to-Edge AtlasMotion Display Word */}
          <div className="pointer-events-auto flex items-end justify-between gap-4">
            <h2 className="font-sans font-normal uppercase tracking-[-0.04em] leading-[0.82] text-[14vw] sm:text-[10.5vw] text-[#F4F1E6] select-none">
              {activeStage.word}
            </h2>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. CONTINUOUS VERTICAL SCROLL CHAPTERS (920VH DESKTOP FLOW)         */}
      {/* =================================================================== */}
      <div className="relative z-20 pointer-events-none">
        {/* CHAPTER 0: ASYMMETRIC ARCHITECTURAL HERO (0%..18%) */}
        <section
          aria-label="Hero"
          className="relative min-h-screen mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 pt-36 pb-10 flex flex-col justify-between"
        >
          <div className="space-y-8 max-w-5xl pointer-events-auto">
            <h1 className="font-sans font-normal uppercase tracking-[-0.03em] leading-[0.94] text-4xl sm:text-6xl lg:text-7xl text-[#F4F1E6]">
              <span className="block">The Capital</span>
              <span className="block">Layer</span>
              <span className="block sm:pl-[26%] text-[#DFBE78]">
                Of Direct Equity
              </span>
            </h1>

            <p className="sm:pl-[34%] text-base sm:text-xl text-[#F4F1E6]/88 max-w-2xl leading-relaxed">
              J&amp;J Equity Group acquires residential and commercial real
              estate directly and converts multi-decade structured settlements
              into court-approved lump sums.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-12 text-[10px] uppercase tracking-[0.22em] text-[#F4F1E6]/65">
            <span>Scroll down to explore</span>
            <span>Downtown Miami · Biscayne Bay Principal Desk</span>
          </div>
        </section>

        {/* Spacer 1: Curtain Rise Into Miami Golden Sky (18%..36%) */}
        <section
          id="atlas-skyline"
          aria-label="Downtown Miami Horizon"
          className="relative min-h-[155vh] flex items-center justify-center px-6 text-center"
        >
          <div className="max-w-4xl space-y-4 [text-shadow:0_4px_28px_rgba(0,0,0,0.85)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFBE78]">
              Miami Principal Capital · Zero Lender Committees
            </p>
            <h2 className="font-sans font-normal uppercase tracking-[-0.03em] leading-[0.94] text-4xl sm:text-6xl lg:text-7xl text-[#F4F1E6]">
              Built to close
              <br />
              on your timeline.
            </h2>
          </div>
        </section>

        {/* Spacer 2: 380vh Scroll Runway Driving Exploded 3D HUD (36%..72%) */}
        <section
          id="settlement-process"
          aria-label="Four-Phase Process Runway"
          className="relative min-h-[340vh]"
        >
          {/* Static / Reduced-Motion inline process fallback */}
          {reducedMotion && (
            <div className="pointer-events-auto mx-auto max-w-[1360px] px-6 py-24 space-y-10">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {PROCESS_STAGES.map((st) => (
                  <div
                    key={st.code}
                    className="border-t border-[#C5A059] pt-4 space-y-2"
                  >
                    <span className="text-xs text-[#C5A059]">{st.code}</span>
                    <h3 className="text-xl font-semibold">{st.word}</h3>
                    <p className="text-sm text-[#F4F1E6]/75">{st.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* CHAPTER 3: ECOSYSTEM WITH TOPOGRAPHIC CONTOURS (72%..86%) */}
        <section
          id="atlas-ecosystem"
          aria-label="The J&J Equity Ecosystem"
          className="relative min-h-[125vh] mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14 py-28 flex flex-col justify-center space-y-20"
        >
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-10 text-center pointer-events-auto">
            <span className="font-sans font-normal uppercase tracking-[-0.02em] text-4xl sm:text-6xl lg:text-7xl text-[#F4F1E6]">
              THE
            </span>
            <BrandLogo variant="mark" className="h-10 sm:h-14 w-auto" />
            <span className="font-sans font-normal uppercase tracking-[-0.02em] text-4xl sm:text-6xl lg:text-7xl text-[#F4F1E6]">
              EQUITY
            </span>
            <span className="w-full font-sans font-normal uppercase tracking-[-0.02em] text-4xl sm:text-6xl lg:text-7xl text-[#DFBE78]">
              ECOSYSTEM
            </span>
          </div>

          <div className="pointer-events-auto grid gap-12 md:grid-cols-2">
            <div className="relative border border-[#F4F1E6]/15 p-8 sm:p-10 space-y-4">
              <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 bg-[#F4F1E6]" />

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                01 · Direct Real Estate Acquisitions
              </p>
              <p className="text-sm sm:text-base text-[#F4F1E6]/82 leading-relaxed">
                Deployed across residential and commercial properties directly
                from J&amp;J Equity Group capital. Indicative offers issued in{" "}
                <strong className="tabular-nums text-[#F4F1E6]">
                  {PLACEHOLDER_FIGURES.offerHours} hours
                </strong>{" "}
                with predictable closings in as little as{" "}
                <strong className="tabular-nums text-[#F4F1E6]">
                  {PLACEHOLDER_FIGURES.closeDays} days
                </strong>
                .
              </p>
              <button
                type="button"
                onClick={() => notifyInquiry("real_estate")}
                className="focus-ring inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#DFBE78] hover:text-[#F4F1E6] cursor-pointer"
              >
                <span>Submit Property</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="relative border border-[#F4F1E6]/15 p-8 sm:p-10 space-y-4">
              <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 bg-[#F4F1E6]" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 bg-[#F4F1E6]" />

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059]">
                02 · Court-Approved Settlements
              </p>
              <p className="text-sm sm:text-base text-[#F4F1E6]/82 leading-relaxed">
                Converting periodic structured settlement and annuity streams into
                one accessible lump sum. Every purchase strictly follows state
                Structured Settlement Protection Acts and IRC §5891 court
                approval.
              </p>
              <button
                type="button"
                onClick={() => notifyInquiry("settlement")}
                className="focus-ring inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#DFBE78] hover:text-[#F4F1E6] cursor-pointer"
              >
                <span>Request Settlement Quote</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <p className="pointer-events-auto text-center text-xs text-[#F4F1E6]/60 max-w-2xl mx-auto">
            {COMPLIANCE_DISCLOSURES.courtApprovalShort}{" "}
            {COMPLIANCE_DISCLOSURES.estimatorIllustrative}
          </p>
        </section>

        {/* CHAPTER 4: GOLDEN MIAMI SKYLINE FINALE (86%..100%) */}
        <section
          aria-label="Ready to Close Finale"
          className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center space-y-10 pointer-events-auto"
        >
          <div className="space-y-4 max-w-4xl [text-shadow:0_6px_32px_rgba(0,0,0,0.85)]">
            <h2 className="font-sans font-normal tracking-[-0.03em] leading-[0.94] text-5xl sm:text-7xl lg:text-8xl text-[#F4F1E6]">
              Built for certainty.
              <br />
              Ready to close.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => notifyInquiry("real_estate")}
            className="focus-ring inline-flex items-center gap-3 bg-[#111211] border border-[#C5A059]/60 px-9 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F1E6] hover:bg-[#C5A059] hover:text-[#111211] transition-colors cursor-pointer"
          >
            <span>Request a Quote</span>
            <span aria-hidden="true">↗</span>
          </button>
        </section>
      </div>
    </div>
  );
}
