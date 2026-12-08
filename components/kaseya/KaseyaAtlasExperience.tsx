"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { MiamiFilmCanvas } from "@/components/kaseya/MiamiFilmCanvas";
import { KaseyaAtlas3DStage } from "@/components/kaseya/KaseyaAtlas3DStage";
import {
  CAPITAL_PILLARS,
  CAREER_TRACKS,
  ILLUSTRATIVE_ESTIMATOR,
  KASEYA_CASE_STUDIES,
  KASEYA_MEDIA,
  KASEYA_PIE_SLICES,
  PLACEHOLDER_FIGURES,
  computeIllustrativeLumpSum,
  formatCurrency,
  type KaseyaPieSlice,
  type TrackId,
} from "@/content/figures";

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

const CHAPTER_PROGRESS_TARGETS = [0.22, 0.38, 0.54, 0.69, 0.81] as const;

const CHAPTER_EDITORIAL_HEADLINES = [
  { pre: "Downtown Miami", accent: "Principal Capital." },
  {
    pre: "Direct Buyouts.",
    accent: `Offer in ${PLACEHOLDER_FIGURES.offerHours} Hours.`,
  },
  { pre: "Future Payments,", accent: "One Lump Sum." },
  { pre: "Institutional", accent: "Track Record." },
  { pre: "Build on the", accent: "Miami Desk." },
] as const;

// Clean cinema drop shadow for backgroundless white/gold typography over bright sunlit footage
const TEXT_GLOW =
  "[text-shadow:0_2px_18px_rgba(4,12,24,0.95),0_1px_4px_rgba(4,12,24,0.92)]";
const HEADLINE_GLOW =
  "[text-shadow:0_4px_28px_rgba(4,12,24,0.92),0_2px_6px_rgba(4,12,24,0.88)]";

type PortfolioFilter =
  | "all"
  | "real_estate"
  | "settlement"
  | "special_situations";

export function KaseyaAtlasExperience() {
  const reducedMotion = useReducedMotion();
  const isHydrated = useIsHydrated();
  const { scrollTo } = useSmoothScroll();

  const [hoveredSlice, setHoveredSlice] = useState<KaseyaPieSlice | null>(null);
  const [hudMode, setHudMode] = useState<"hero" | "chapters" | "finale">("hero");
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const [monthly, setMonthly] = useState<number>(
    ILLUSTRATIVE_ESTIMATOR.defaultMonthly
  );
  const [years, setYears] = useState<number>(ILLUSTRATIVE_ESTIMATOR.defaultYears);
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>("all");
  const [drawerKind, setDrawerKind] = useState<"portfolio" | "careers" | null>(
    null
  );

  const worldRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef<number>(0);
  const smoothedProgressRef = useRef<number>(0);
  const topProgressRef = useRef<HTMLDivElement | null>(null);

  const totalPayments = years * 12;
  const illustrativeLumpSum = useMemo(
    () => computeIllustrativeLumpSum(monthly, years),
    [monthly, years]
  );

  const visibleCases =
    portfolioFilter === "all"
      ? KASEYA_CASE_STUDIES
      : KASEYA_CASE_STUDIES.filter((c) => c.category === portfolioFilter);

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
      scrollTo("#contact", { offset: -40, duration: 1.0 });
    },
    [scrollTo]
  );

  const jumpToProgress = useCallback(
    (targetP: number) => {
      const world = worldRef.current;
      if (!world) return;
      const maxScroll = Math.max(1, world.scrollHeight - window.innerHeight);
      const targetY = world.offsetTop + maxScroll * targetP;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    []
  );

  useEffect(() => {
    const onJumpSector = (e: Event) => {
      const custom = e as CustomEvent<{ index?: number }>;
      const idx = custom.detail?.index;
      if (
        typeof idx === "number" &&
        idx >= 0 &&
        idx < CHAPTER_PROGRESS_TARGETS.length
      ) {
        jumpToProgress(CHAPTER_PROGRESS_TARGETS[idx]);
      }
    };
    window.addEventListener("jj:jump-kaseya-sector", onJumpSector);
    return () =>
      window.removeEventListener("jj:jump-kaseya-sector", onJumpSector);
  }, [jumpToProgress]);

  useEffect(() => {
    if (!drawerKind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerKind(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerKind]);

  // Direct zero-overhead passive native scroll listener (like mokisystems.us — no ScrollTrigger/Lenis lag!)
  useEffect(() => {
    if (!isHydrated || reducedMotion) return;
    let prevMode: "hero" | "chapters" | "finale" = "hero";
    let prevChapter = 0;

    const updateFromScroll = () => {
      const world = worldRef.current;
      if (!world) return;
      const maxScroll = Math.max(1, world.scrollHeight - window.innerHeight);
      const raw = (window.scrollY - world.offsetTop) / maxScroll;
      const p = Math.max(0, Math.min(1, raw));
      targetProgressRef.current = p;

      if (topProgressRef.current) {
        topProgressRef.current.style.transform = `scaleX(${p})`;
      }

      const nextMode: "hero" | "chapters" | "finale" =
        p < 0.13 ? "hero" : p < 0.87 ? "chapters" : "finale";
      if (nextMode !== prevMode) {
        prevMode = nextMode;
        setHudMode(nextMode);
      }

      const nextChapter =
        p < 0.3
          ? 0
          : p < 0.46
            ? 1
            : p < 0.62
              ? 2
              : p < 0.75
                ? 3
                : 4;
      if (nextChapter !== prevChapter) {
        prevChapter = nextChapter;
        setActiveChapterIdx(nextChapter);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, [isHydrated, reducedMotion]);

  const handleSelectSlice = useCallback(
    (_slice: KaseyaPieSlice, idx: number) => {
      const targetP = CHAPTER_PROGRESS_TARGETS[idx] ?? 0.22;
      setActiveChapterIdx(idx);
      jumpToProgress(targetP);
    },
    [jumpToProgress]
  );

  const handleMonthlyChange = (val: number) => {
    const clamped = Math.max(
      ILLUSTRATIVE_ESTIMATOR.minMonthly,
      Math.min(
        ILLUSTRATIVE_ESTIMATOR.maxMonthly,
        Number.isFinite(val) ? val : ILLUSTRATIVE_ESTIMATOR.defaultMonthly
      )
    );
    setMonthly(clamped);
  };

  const handleYearsChange = (val: number) => {
    const clamped = Math.max(
      ILLUSTRATIVE_ESTIMATOR.minYears,
      Math.min(
        ILLUSTRATIVE_ESTIMATOR.maxYears,
        Math.round(
          Number.isFinite(val) ? val : ILLUSTRATIVE_ESTIMATOR.defaultYears
        )
      )
    );
    setYears(clamped);
  };

  const handleReplayHandshake = () => {
    window.dispatchEvent(new CustomEvent("jj:replay-handshake"));
  };

  const activeSlice =
    KASEYA_PIE_SLICES[activeChapterIdx] ?? KASEYA_PIE_SLICES[0];
  const activeHeadline =
    CHAPTER_EDITORIAL_HEADLINES[activeChapterIdx] ??
    CHAPTER_EDITORIAL_HEADLINES[0];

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

  return (
    <div
      ref={worldRef}
      aria-label="J&J Equity Group — Sunlit Miami Continuous Flight & 3D Kaseya Experience"
      className="relative bg-[#0B192C] text-white selection:bg-[#FFE49E]/30"
    >
      {/* Top 2px GPU progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-white/15"
      >
        <div
          ref={topProgressRef}
          className="h-full w-full origin-left bg-[#FFE49E]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* =================================================================== */}
      {/* 1. FIXED BUTTER-SMOOTH 360-FRAME MIAMI FLIGHT + HERO-ONLY 3D PIE    */}
      {/* =================================================================== */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#0B192C]">
        {isHydrated && (
          <MiamiFilmCanvas
            targetProgressRef={targetProgressRef}
            smoothedProgressRef={smoothedProgressRef}
            frameCount={KASEYA_MEDIA.continuousFlight.frameCount}
            frameFolder={KASEYA_MEDIA.continuousFlight.frameFolder}
            reducedMotion={reducedMotion}
          />
        )}

        {/* Hero-Only Interactive 3D Kaseya Rooftop Pie Chart (disappears cleanly & pauses WebGL once scrolled past Hero!) */}
        {isHydrated && (
          <div className="pointer-events-auto absolute inset-0 z-10">
            <KaseyaAtlas3DStage
              progressRef={smoothedProgressRef}
              reducedMotion={reducedMotion}
              showHeroLabels={hudMode === "hero"}
              onHoverSlice={setHoveredSlice}
              onSelectSlice={handleSelectSlice}
            />
          </div>
        )}
      </div>

      {/* Subtle architectural Swiss 6-column hairlines (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 hidden sm:block overflow-hidden"
      >
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-6 border-x border-white/[0.07]">
          <div className="border-r border-white/[0.07]" />
          <div className="border-r border-white/[0.07]" />
          <div className="border-r border-white/[0.07]" />
          <div className="border-r border-white/[0.07]" />
          <div className="border-r border-white/[0.07]" />
          <div />
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. BREATHABLE SINGLE-FOCUS 5-CHAPTER HUD (13%..87%)                 */}
      {/* =================================================================== */}
      {isHydrated && !reducedMotion && hudMode === "chapters" && (
        <div
          id="kaseya-chapters-hud"
          className="pointer-events-none fixed inset-0 z-20 mx-auto flex max-w-[1440px] flex-col justify-between px-5 sm:px-10 lg:px-14 pt-24 sm:pt-28 pb-6 sm:pb-8"
        >
          {/* Spacer keeps focal story centered cleanly in open Miami sky/water */}
          <div aria-hidden="true" />

          {/* ONE single airy editorial block per viewport (alternating left/right) */}
          <div
            className={`my-auto flex w-full ${
              activeChapterIdx === 1 || activeChapterIdx === 3
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`w-full max-w-lg bg-transparent ${
                activeChapterIdx === 1 || activeChapterIdx === 3
                  ? "lg:text-right"
                  : "text-left"
              }`}
            >
              {/* Single crisp chapter eyebrow (no duplicate top bar or giant bottom word) */}
              <div
                className={`inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] ${TEXT_GLOW}`}
              >
                <span className="text-[#FFE49E] tabular-nums">
                  {activeSlice.code}
                </span>
                <span className="text-white/45">·</span>
                <span data-chapter-word="true" className="text-white">
                  {activeSlice.label}
                </span>
              </div>

              <h2
                className={`mt-2.5 sm:mt-3 font-sans text-3xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.03em] leading-[1.03] text-white ${HEADLINE_GLOW}`}
              >
                {activeHeadline.pre}{" "}
                <em className="block font-serif font-normal italic text-[#FFE49E] text-[1.1em] leading-[1.06]">
                  {activeHeadline.accent}
                </em>
              </h2>

              {/* CHAPTER 01 · ABOUT */}
              {activeChapterIdx === 0 && (
                <div className={`mt-4 sm:mt-5 space-y-5 ${TEXT_GLOW}`}>
                  <p className="text-sm sm:text-lg font-medium text-white/95 leading-relaxed max-w-md">
                    Principal private equity buyouts along Miami&apos;s Biscayne
                    Bay &amp; Kaseya Center corridor.
                  </p>
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#FFE49E] tabular-nums">
                    {PLACEHOLDER_FIGURES.yearsActiveLabel} Years &nbsp;·&nbsp;{" "}
                    {PLACEHOLDER_FIGURES.capitalDeployedLabel} Deployed &nbsp;·&nbsp;{" "}
                    {PLACEHOLDER_FIGURES.statesLabel} States
                  </p>
                  <button
                    type="button"
                    onClick={() => notifyInquiry("real_estate")}
                    className="focus-ring pointer-events-auto inline-flex items-center gap-2 border-b-2 border-[#FFE49E] pb-1 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#FFE49E] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Speak with the Miami Desk</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}

              {/* CHAPTER 02 · REAL ESTATE */}
              {activeChapterIdx === 1 && (
                <div
                  className={`mt-4 sm:mt-5 space-y-5 lg:flex lg:flex-col lg:items-end ${TEXT_GLOW}`}
                >
                  <p className="text-sm sm:text-lg font-medium text-white/95 leading-relaxed max-w-md">
                    Internal balance-sheet capital with zero financing
                    contingencies — closing in as little as{" "}
                    {PLACEHOLDER_FIGURES.closeDays} days.
                  </p>
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#FFE49E] tabular-nums">
                    01 Submit &nbsp;→&nbsp; 02 Offer (
                    {PLACEHOLDER_FIGURES.offerHours}h) &nbsp;→&nbsp; 03 Close (
                    {PLACEHOLDER_FIGURES.closeDays}d)
                  </p>
                  <button
                    type="button"
                    onClick={() => notifyInquiry("real_estate")}
                    className="focus-ring pointer-events-auto inline-flex items-center gap-2 border-b-2 border-[#FFE49E] pb-1 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#FFE49E] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Submit a Property</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}

              {/* CHAPTER 03 · STRUCTURED SETTLEMENTS (Compact Inline Estimator) */}
              {activeChapterIdx === 2 && (
                <div
                  className={`pointer-events-auto mt-4 sm:mt-5 space-y-4 max-w-md ${TEXT_GLOW}`}
                >
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <label
                          htmlFor="kaseya-monthly-input"
                          className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white/90"
                        >
                          Monthly
                        </label>
                        <input
                          id="kaseya-monthly-input"
                          type="number"
                          min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                          max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                          step={50}
                          value={monthly}
                          onChange={(e) =>
                            handleMonthlyChange(Number(e.target.value))
                          }
                          className="focus-ring w-20 text-right border-0 border-b border-white/50 bg-transparent px-0 py-0 text-sm sm:text-base font-bold tabular-nums text-white focus:border-[#FFE49E]"
                        />
                      </div>
                      <input
                        id="kaseya-monthly-slider"
                        aria-label="Monthly Payment Slider"
                        type="range"
                        min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                        max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                        step={50}
                        value={monthly}
                        onChange={(e) =>
                          handleMonthlyChange(Number(e.target.value))
                        }
                        style={{ ["--slider-pct" as string]: `${monthlyPct}%` }}
                        className="gold-slider"
                      />
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <label
                          htmlFor="kaseya-years-input"
                          className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white/90"
                        >
                          Years ({totalPayments}x)
                        </label>
                        <input
                          id="kaseya-years-input"
                          type="number"
                          min={ILLUSTRATIVE_ESTIMATOR.minYears}
                          max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                          step={1}
                          value={years}
                          onChange={(e) =>
                            handleYearsChange(Number(e.target.value))
                          }
                          className="focus-ring w-12 text-right border-0 border-b border-white/50 bg-transparent px-0 py-0 text-sm sm:text-base font-bold tabular-nums text-white focus:border-[#FFE49E]"
                        />
                      </div>
                      <input
                        id="kaseya-years-slider"
                        aria-label="Years Remaining Slider"
                        type="range"
                        min={ILLUSTRATIVE_ESTIMATOR.minYears}
                        max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                        step={1}
                        value={years}
                        onChange={(e) =>
                          handleYearsChange(Number(e.target.value))
                        }
                        style={{ ["--slider-pct" as string]: `${yearsPct}%` }}
                        className="gold-slider"
                      />
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-white/30">
                    <div>
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFE49E]">
                        Illustrative only — not an offer
                      </span>
                      <span
                        data-illustrative-lump-sum="true"
                        className="font-serif text-3xl sm:text-4xl font-semibold text-white tabular-nums"
                      >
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
                      className="focus-ring text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#FFE49E] hover:text-white border-b-2 border-[#FFE49E] pb-0.5 cursor-pointer shrink-0"
                    >
                      Get Quote →
                    </button>
                  </div>

                  <p className="text-[11px] text-white/85 leading-snug">
                    Court-approved transfers under state SSPAs &amp; IRC §5891.
                  </p>
                </div>
              )}

              {/* CHAPTER 04 · PORTFOLIO (Concise Split + On-Demand Case Studies Drawer) */}
              {activeChapterIdx === 3 && (
                <div
                  className={`mt-4 sm:mt-5 space-y-5 lg:flex lg:flex-col lg:items-end ${TEXT_GLOW}`}
                >
                  <p className="text-sm sm:text-lg font-medium text-white/95 leading-relaxed max-w-md">
                    Direct balance-sheet acquisitions across real estate,
                    court-approved settlements, and special situations.
                  </p>
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#FFE49E] tabular-nums">
                    {CAPITAL_PILLARS.map((pl) => pl.shareLabel).join("  ·  ")}
                  </p>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-6 lg:justify-end">
                    <button
                      type="button"
                      data-open-drawer="portfolio"
                      onClick={() => setDrawerKind("portfolio")}
                      className="focus-ring inline-flex items-center gap-2 border-b-2 border-[#FFE49E] pb-1 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#FFE49E] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>View Case Studies</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => notifyInquiry("special_situations")}
                      className="focus-ring inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-white/90 hover:text-[#FFE49E] transition-colors cursor-pointer"
                    >
                      <span>Discuss Mandate →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* CHAPTER 05 · CAREERS (Concise Intro + On-Demand Open Roles Drawer) */}
              {activeChapterIdx === 4 && (
                <div className={`mt-4 sm:mt-5 space-y-5 ${TEXT_GLOW}`}>
                  <p className="text-sm sm:text-lg font-medium text-white/95 leading-relaxed max-w-md">
                    Work directly alongside principals underwriting buyouts and
                    structured acquisitions in Downtown Miami.
                  </p>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      data-open-drawer="careers"
                      onClick={() => setDrawerKind("careers")}
                      className="focus-ring inline-flex items-center gap-2 border-b-2 border-[#FFE49E] pb-1 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#FFE49E] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Explore Open Roles ({CAREER_TRACKS.length})</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        notifyInquiry("real_estate", "Career inquiry — Downtown Miami")
                      }
                      className="focus-ring inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-white/90 hover:text-[#FFE49E] transition-colors cursor-pointer"
                    >
                      <span>Apply Directly →</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Minimal Bottom Dock: Subtle Kaseya Roof Return + 5 Clean Journey Dashes */}
          <div className="pointer-events-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className={`focus-ring bg-transparent text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white/85 hover:text-[#FFE49E] transition-colors cursor-pointer ${TEXT_GLOW}`}
            >
              ↑ Kaseya Roof
            </button>

            <div
              className="flex items-center gap-2 sm:gap-2.5 bg-transparent"
              role="tablist"
              aria-label="Journey chapters"
            >
              {KASEYA_PIE_SLICES.map((sl, idx) => {
                const active = idx === activeChapterIdx;
                return (
                  <button
                    key={sl.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Jump to ${sl.code} ${sl.label}`}
                    onClick={() => jumpToProgress(CHAPTER_PROGRESS_TARGETS[idx])}
                    className={`focus-ring h-1.5 rounded-full transition-all cursor-pointer shadow-[0_2px_10px_rgba(4,12,24,0.65)] ${
                      active
                        ? "w-7 sm:w-9 bg-[#FFE49E]"
                        : "w-3 sm:w-3.5 bg-white/55 hover:bg-[#FFE49E]"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ON-DEMAND TRANSLUCENT DRAWER FOR DEEP CASE STUDIES & OPEN ROLES */}
      {drawerKind && (
        <div
          role="dialog"
          aria-modal="true"
          data-detail-drawer={drawerKind}
          className="fixed inset-0 z-50 flex justify-end bg-[#070B14]/65 backdrop-blur-md"
          onClick={() => setDrawerKind(null)}
        >
          <div
            className="relative flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-[#0B192C]/95 border-l border-white/15 px-6 sm:px-9 py-8 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE49E]">
                  {drawerKind === "portfolio"
                    ? "04 · Representative Portfolio"
                    : "05 · Miami Principal Desk"}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerKind(null)}
                  className="focus-ring text-xs font-semibold uppercase tracking-[0.16em] text-white/80 hover:text-[#FFE49E] cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              {drawerKind === "portfolio" ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-4 border-b border-white/10 pb-3">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "real_estate", label: "Real Estate" },
                        { id: "settlement", label: "Settlements" },
                        { id: "special_situations", label: "Special" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPortfolioFilter(tab.id)}
                        className={`focus-ring pb-1 text-xs font-bold uppercase tracking-[0.14em] border-b-2 cursor-pointer transition-colors ${
                          portfolioFilter === tab.id
                            ? "border-[#FFE49E] text-[#FFE49E]"
                            : "border-transparent text-white/65 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="divide-y divide-white/12">
                    {visibleCases.map((cs) => (
                      <div key={cs.id} className="py-4 space-y-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-base font-semibold text-white">
                            {cs.title}
                          </span>
                          <span className="font-serif text-xl font-semibold text-[#FFE49E] shrink-0 tabular-nums">
                            {cs.figure}
                          </span>
                        </div>
                        <p className="text-xs uppercase tracking-[0.14em] text-[#FFE49E]/80">
                          {cs.timeline}
                        </p>
                        <p className="text-sm text-white/75 leading-relaxed pt-1">
                          {cs.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/12">
                  {CAREER_TRACKS.map((track) => (
                    <div key={track.id} className="py-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-base font-semibold text-white">
                          {track.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerKind(null);
                            notifyInquiry(
                              "real_estate",
                              `Career inquiry — ${track.role} (Downtown Miami)`
                            );
                          }}
                          className="focus-ring text-xs font-bold uppercase tracking-[0.14em] text-[#FFE49E] hover:text-white shrink-0 cursor-pointer"
                        >
                          Apply →
                        </button>
                      </div>
                      <p className="text-sm text-white/80 leading-relaxed">
                        {track.focus}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="pt-8 text-xs text-white/55">
              Bracketed transaction figures are illustrative placeholders pending
              executive review.
            </p>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. SNAPPY CONTINUOUS VERTICAL SCROLL RUNWAY                         */}
      {/* =================================================================== */}
      <div className="relative z-20 pointer-events-none">
        {/* CHAPTER 0: CRYSTAL-CLEAR 90° SUNLIT KASEYA CENTER HERO */}
        <section
          id="kaseya-hero"
          aria-label="Kaseya Center 90-Degree Sunlit Aerial 3D Hero"
          className="relative h-[100svh] min-h-[620px] mx-auto max-w-[1440px] px-4 sm:px-10 lg:px-14 pt-4 sm:pt-6 pb-5 sm:pb-6 flex flex-col justify-between"
        >
          {/* TOP: Official J&J Equity Group Logo Centered Above Kaseya's Circular Roof */}
          <div className="flex w-full items-start justify-between">
            <div
              className={`hidden md:flex flex-col gap-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-white ${TEXT_GLOW}`}
            >
              <span>25.7814° N · 80.1870° W</span>
              <span className="text-[#FFE49E]">
                Kaseya Center · Downtown Miami
              </span>
            </div>

            <div className="pointer-events-auto mx-auto flex flex-col items-center text-center">
              <BrandLogo
                priority
                className="h-8 sm:h-11 lg:h-12 w-auto drop-shadow-[0_4px_18px_rgba(4,12,24,0.9)]"
              />
              <span
                className={`mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#FFE49E] ${TEXT_GLOW}`}
              >
                Downtown Miami · Private Equity Buyouts
              </span>
            </div>

            <button
              type="button"
              onClick={handleReplayHandshake}
              className={`pointer-events-auto focus-ring hidden md:inline-flex items-center gap-1.5 bg-transparent text-xs font-semibold uppercase tracking-[0.2em] text-white hover:text-[#FFE49E] transition-colors cursor-pointer ${TEXT_GLOW}`}
            >
              <span aria-hidden="true">↺</span>
              <span>Replay Intro</span>
            </button>
          </div>

          {/* LEFT / RIGHT 100% BACKGROUNDLESS TELEMETRY RAILS (Desktop) */}
          <div
            aria-live="polite"
            className="hidden lg:flex w-full items-center justify-between my-auto"
          >
            <div
              className={`max-w-[280px] py-2 pl-5 border-l-2 border-[#FFE49E] bg-transparent ${TEXT_GLOW}`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFE49E]">
                {hoveredSlice
                  ? `${hoveredSlice.code} · ${hoveredSlice.eyebrow}`
                  : "Kaseya Rooftop Dial"}
              </p>
              <h1
                className={`mt-1.5 font-sans font-semibold uppercase tracking-[-0.025em] leading-[0.98] text-4xl xl:text-[46px] text-white ${HEADLINE_GLOW}`}
              >
                {hoveredSlice ? hoveredSlice.label : "The Capital Layer"}
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-white/95 leading-relaxed">
                {hoveredSlice
                  ? hoveredSlice.summary
                  : "Hover any rooftop sector to elevate in 3D, or click to launch our sunlit Miami aerial flight."}
              </p>
            </div>

            <div
              className={`max-w-[260px] py-2 pr-5 text-right border-r-2 border-white/65 bg-transparent ${TEXT_GLOW}`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFE49E]">
                {hoveredSlice ? hoveredSlice.metricBadge : "Single-Take Flight"}
              </p>
              <p className="mt-1.5 text-sm font-semibold uppercase tracking-[0.14em] text-white leading-snug">
                {hoveredSlice
                  ? "Click sector to enter ↗"
                  : "Kaseya Roof → Biscayne Bay → Skyline"}
              </p>
            </div>
          </div>

          <h1 className="sr-only lg:hidden">
            {hoveredSlice ? hoveredSlice.label : "The Capital Layer"}
          </h1>

          {/* BOTTOM CENTER (Directly Underneath Kaseya Center's 90° Circular Rooftop): Primary Contact Us CTA */}
          <div className="pointer-events-auto mx-auto flex flex-col items-center gap-2">
            <button
              type="button"
              data-hero-contact-cta="true"
              onClick={() => notifyInquiry("real_estate")}
              className="focus-ring group inline-flex items-center gap-3 rounded-full bg-[#0B192C] border border-[#FFE49E]/55 px-8 sm:px-11 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-white hover:bg-[#FFE49E] hover:text-[#0B192C] transition-all duration-200 cursor-pointer shadow-[0_12px_34px_rgba(4,12,24,0.5)]"
            >
              <span>Contact Us</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </button>

            <div
              className={`inline-flex items-center gap-3 whitespace-nowrap bg-transparent text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-white ${TEXT_GLOW}`}
            >
              <span>Select any sector on the roof</span>
              <span className="text-[#FFE49E]">·</span>
              <button
                type="button"
                onClick={() => jumpToProgress(CHAPTER_PROGRESS_TARGETS[0])}
                className="hover:text-[#FFE49E] transition-colors cursor-pointer"
              >
                Or Scroll ↓
              </button>
            </div>
          </div>
        </section>

        {/* SNAPPY CONTINUOUS 5-CHAPTER FLIGHT RUNWAY (460vh — responsive & effortless!) */}
        <section
          id="kaseya-runway"
          aria-label="Continuous Sunlit Miami Flight Runway"
          className="relative min-h-[460vh]"
        >
          {reducedMotion && (
            <div className="pointer-events-auto mx-auto max-w-[1360px] px-6 py-24 space-y-10">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
                {KASEYA_PIE_SLICES.map((sl) => (
                  <div
                    key={sl.id}
                    className={`border-t-2 border-[#FFE49E] pt-4 space-y-2 bg-transparent ${TEXT_GLOW}`}
                  >
                    <span className="text-xs font-bold text-[#FFE49E]">
                      {sl.code}
                    </span>
                    <h3 className="text-xl font-semibold uppercase text-white">
                      {sl.label}
                    </h3>
                    <p className="text-sm text-white/90">{sl.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* FINALE: SERENE ATMOSPHERIC TRANSITION INTO #CONTACT (Zero duplicate cards) */}
        <section
          aria-label="Downtown Miami Panoramic Finale"
          className="relative min-h-[65vh] w-full px-5 sm:px-10 lg:px-14 py-24 flex flex-col items-center justify-center text-center pointer-events-auto bg-gradient-to-b from-transparent via-[#0B192C]/70 to-[#07080A]"
        >
          <div className="space-y-4 max-w-3xl">
            <p
              className={`text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#FFE49E] ${TEXT_GLOW}`}
            >
              Downtown Miami · Principal Capital
            </p>
            <h2
              className={`font-sans font-semibold tracking-[-0.03em] leading-[0.98] text-4xl sm:text-6xl lg:text-7xl text-white ${HEADLINE_GLOW}`}
            >
              Built for certainty.
              <em className="block font-serif font-normal italic text-[#FFE49E] text-[1.08em]">
                Ready to close.
              </em>
            </h2>
          </div>
        </section>
      </div>
    </div>
  );
}
