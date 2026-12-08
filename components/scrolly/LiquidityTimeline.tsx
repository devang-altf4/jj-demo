"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import {
  COMPLIANCE_DISCLOSURES,
  CONCEPT_2_COPY,
  FIRM_META,
  ILLUSTRATIVE_ESTIMATOR,
  MIAMI_ASSETS,
  computeIllustrativeLumpSum,
  formatCurrency,
} from "@/content/figures";
import {
  Liquidity3DStage,
  type FormationMode,
} from "@/components/scrolly/Liquidity3DStage";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { ComplianceNote } from "@/components/ui/ComplianceNote";
import { TiltCard } from "@/components/ui/TiltCard";
import { MagneticButton } from "@/components/ui/MagneticButton";

function notifyOrbBadge(ready: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent("jj_orb_badge", { detail: { ready } }));
  } catch {
    // Ignore dispatch errors
  }
}

type ViewportMode = "static" | "desktop" | "mobile";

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

const FORMATION_OPTIONS: { id: FormationMode; label: string }[] = [
  { id: "helix", label: "Helix" },
  { id: "vortex", label: "Vortex" },
  { id: "vault", label: "Vault Ring" },
];

export function LiquidityTimeline() {
  const reducedMotion = useReducedMotion();
  const isHydrated = useIsHydrated();
  const isDesktopViewport = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    () => false
  );
  const { scrollTo } = useSmoothScroll();

  const mode: ViewportMode = useMemo(() => {
    if (!isHydrated || reducedMotion) return "static";
    return isDesktopViewport ? "desktop" : "mobile";
  }, [isHydrated, reducedMotion, isDesktopViewport]);

  const [monthly, setMonthly] = useState<number>(
    ILLUSTRATIVE_ESTIMATOR.defaultMonthly
  );
  const [years, setYears] = useState<number>(
    ILLUSTRATIVE_ESTIMATOR.defaultYears
  );
  const [formation, setFormation] = useState<FormationMode>("helix");
  const [burstSignal, setBurstSignal] = useState<number>(0);
  const [burstCount, setBurstCount] = useState<number>(0);
  const [focusedMilestoneIndex, setFocusedMilestoneIndex] = useState<
    number | null
  >(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [scrollRatios, setScrollRatios] = useState<{
    paymentRatio: number;
    lumpRatio: number;
  }>({ paymentRatio: 1, lumpRatio: 0 });

  const totalPayments = years * 12;
  const illustrativeLumpSum = useMemo(
    () => computeIllustrativeLumpSum(monthly, years),
    [monthly, years]
  );

  const displayPaymentCount = Math.max(
    1,
    Math.round(1 + (totalPayments - 1) * scrollRatios.paymentRatio)
  );
  const displayLumpCounter = Math.round(
    illustrativeLumpSum * scrollRatios.lumpRatio
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const bgWaitRef = useRef<HTMLDivElement | null>(null);
  const bgEventsRef = useRef<HTMLDivElement | null>(null);
  const bgCompressRef = useRef<HTMLDivElement | null>(null);
  const bgFinaleRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const eventsRef = useRef<HTMLDivElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const headlineWrapRef = useRef<HTMLDivElement | null>(null);

  const mobilePinRef = useRef<HTMLDivElement | null>(null);
  const mobileBgWaitRef = useRef<HTMLDivElement | null>(null);
  const mobileBgFinaleRef = useRef<HTMLDivElement | null>(null);
  const mobileOrbCardRef = useRef<HTMLDivElement | null>(null);

  const stRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      notifyOrbBadge(false);
    };
  }, []);

  // Kinetic split-word entrance when active chapter transitions
  useLayoutEffect(() => {
    if (reducedMotion || mode === "static") return;
    const wrap = headlineWrapRef.current;
    if (!wrap) return;
    const words = wrap.querySelectorAll(".c2-word");
    if (!words.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 105, rotateX: -42, autoAlpha: 0 },
        {
          yPercent: 0,
          rotateX: 0,
          autoAlpha: 1,
          stagger: 0.04,
          duration: 0.55,
          ease: "expo.out",
          overwrite: true,
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, [activeChapterIdx, mode, reducedMotion]);

  // Desktop GSAP 540vh Pin + 3D Telemetry + Layer Crossfade
  useLayoutEffect(() => {
    if (mode !== "desktop" || reducedMotion) return;
    const stage = stageRef.current;
    if (!stage) return;

    progressRef.current = 0;
    velocityRef.current = 0;

    const ctx = gsap.context(() => {
      const proxy = { paymentRatio: 1, lumpRatio: 0 };
      let lastIdx = -1;

      const eventCards = stage.querySelectorAll(".liq__event");
      gsap.set(eventCards, { autoAlpha: 0, y: 28, scale: 0.94 });
      if (beamRef.current) {
        gsap.set(beamRef.current, { xPercent: -120, autoAlpha: 0 });
      }
      if (ctaWrapRef.current) {
        gsap.set(ctaWrapRef.current, { autoAlpha: 0, y: 30, scale: 0.94 });
      }
      if (bgWaitRef.current) gsap.set(bgWaitRef.current, { opacity: 0.78, scale: 1 });
      if (bgEventsRef.current) gsap.set(bgEventsRef.current, { opacity: 0, scale: 1.04 });
      if (bgCompressRef.current) gsap.set(bgCompressRef.current, { opacity: 0, scale: 1.05 });
      if (bgFinaleRef.current) gsap.set(bgFinaleRef.current, { opacity: 0, scale: 1.06 });
      if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "liquidity",
          trigger: stage,
          start: "top top",
          end: "+=540%",
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          snap: {
            snapTo: "labels",
            directional: false,
            duration: { min: 0.3, max: 0.75 },
            delay: 0.08,
            ease: "power2.inOut",
          },
          onUpdate: (self) => {
            const p = self.progress;
            progressRef.current = p;
            velocityRef.current = self.getVelocity();

            const nextIdx = p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.8 ? 2 : 3;
            if (nextIdx !== lastIdx) {
              lastIdx = nextIdx;
              setActiveChapterIdx(nextIdx);
            }

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.015, p)})`;
            }

            notifyOrbBadge(p >= 0.85);
          },
        },
      });

      stRef.current = tl.scrollTrigger ?? null;

      tl.addLabel("wait", 0)
        // Chapter 01 -> 02: Deep blue-gold zoom -> Biscayne Events layer
        .to(bgWaitRef.current, { scale: 1.06, duration: 0.26, ease: "none" }, 0)
        .to(bgWaitRef.current, { opacity: 0, duration: 0.18, ease: "power2.inOut" }, 0.16)
        .to(
          bgEventsRef.current,
          { opacity: 0.72, scale: 1, duration: 0.18, ease: "power2.inOut" },
          0.16
        )
        .to(
          eventCards,
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            stagger: 0.04,
            duration: 0.1,
            ease: "back.out(1.4)",
          },
          0.18
        )
        .addLabel("events", 0.28)
        // Chapter 02 -> 03: Dismiss milestones, sweep gold glare, fade to Compression aerial
        .to(
          eventCards,
          { autoAlpha: 0, y: -18, scale: 0.96, duration: 0.08, ease: "power2.in" },
          0.42
        )
        .to(bgEventsRef.current, { opacity: 0, duration: 0.18, ease: "power2.inOut" }, 0.42)
        .to(
          bgCompressRef.current,
          { opacity: 0.78, scale: 1, duration: 0.22, ease: "power2.inOut" },
          0.42
        )
        .to(
          beamRef.current,
          { xPercent: 165, autoAlpha: 0.92, duration: 0.24, ease: "power2.inOut" },
          0.45
        )
        .addLabel("compress", 0.56)
        // Chapter 03 -> 04: Drop remaining count N -> 1 while 3D bars spiral inward
        .to(beamRef.current, { autoAlpha: 0, duration: 0.08 }, 0.68)
        .to(
          proxy,
          {
            paymentRatio: 0,
            duration: 0.32,
            ease: "power3.in",
            onUpdate: () => {
              setScrollRatios({
                paymentRatio: proxy.paymentRatio,
                lumpRatio: proxy.lumpRatio,
              });
            },
          },
          0.54
        )
        // Chapter 04: Crossfade to Kaseya Finale & bloom Illustrative Lump-Sum overlay
        .to(bgCompressRef.current, { opacity: 0, duration: 0.16, ease: "power2.inOut" }, 0.78)
        .to(
          bgFinaleRef.current,
          { opacity: 0.84, scale: 1, duration: 0.2, ease: "power2.inOut" },
          0.78
        )
        .to(
          proxy,
          {
            lumpRatio: 1,
            duration: 0.14,
            ease: "power2.out",
            onUpdate: () => {
              setScrollRatios({
                paymentRatio: proxy.paymentRatio,
                lumpRatio: proxy.lumpRatio,
              });
            },
          },
          0.83
        )
        .to(
          ctaWrapRef.current,
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.14, ease: "expo.out" },
          0.85
        )
        .addLabel("lump", 1);
    }, stage);

    return () => {
      ctx.revert();
      ScrollTrigger.getById("liquidity")?.kill(true);
      stRef.current = null;
    };
  }, [mode, reducedMotion]);

  // Mobile GSAP 300vh Interactive 3D Experience
  useLayoutEffect(() => {
    if (mode !== "mobile" || reducedMotion) return;
    const pinEl = mobilePinRef.current;
    if (!pinEl) return;

    progressRef.current = 0;
    velocityRef.current = 0;

    const ctx = gsap.context(() => {
      const proxy = { paymentRatio: 1, lumpRatio: 0 };
      let lastIdx = -1;

      gsap.set(mobileOrbCardRef.current, { scale: 0.9, autoAlpha: 0, y: 20 });
      if (mobileBgWaitRef.current) gsap.set(mobileBgWaitRef.current, { opacity: 0.78 });
      if (mobileBgFinaleRef.current) gsap.set(mobileBgFinaleRef.current, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          id: "liquidity-mobile",
          trigger: pinEl,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          snap: {
            snapTo: [0, 0.5, 1],
            directional: false,
            duration: { min: 0.25, max: 0.6 },
            ease: "power2.inOut",
          },
          onUpdate: (self) => {
            const p = self.progress;
            progressRef.current = p;
            velocityRef.current = self.getVelocity();
            const nextIdx = p < 0.35 ? 0 : p < 0.78 ? 2 : 3;
            if (nextIdx !== lastIdx) {
              lastIdx = nextIdx;
              setActiveChapterIdx(nextIdx);
            }
            notifyOrbBadge(p >= 0.85);
          },
        },
      });

      tl.to(mobileBgWaitRef.current, { opacity: 0, duration: 0.3 }, 0.45)
        .to(mobileBgFinaleRef.current, { opacity: 0.8, duration: 0.3 }, 0.45)
        .to(
          proxy,
          {
            paymentRatio: 0,
            duration: 0.62,
            onUpdate: () => {
              setScrollRatios({
                paymentRatio: proxy.paymentRatio,
                lumpRatio: proxy.lumpRatio,
              });
            },
          },
          0.15
        )
        .to(
          proxy,
          {
            lumpRatio: 1,
            duration: 0.24,
            onUpdate: () => {
              setScrollRatios({
                paymentRatio: proxy.paymentRatio,
                lumpRatio: proxy.lumpRatio,
              });
            },
          },
          0.74
        )
        .to(
          mobileOrbCardRef.current,
          { scale: 1, autoAlpha: 1, y: 0, duration: 0.24, ease: "back.out(1.4)" },
          0.75
        );
    }, pinEl);

    return () => {
      ctx.revert();
      ScrollTrigger.getById("liquidity-mobile")?.kill(true);
    };
  }, [mode, reducedMotion]);

  const triggerBurst = useCallback(() => {
    setBurstSignal((s) => s + 1);
    setBurstCount((c) => c + 1);
  }, []);

  const handleCoreClick = useCallback(() => {
    setBurstCount((c) => c + 1);
  }, []);

  const handleFormationSelect = (nextMode: FormationMode) => {
    setFormation(nextMode);
    setBurstSignal((s) => s + 1);
    setBurstCount((c) => c + 1);
  };

  const handleMilestoneInteract = (index: number) => {
    setFocusedMilestoneIndex((prev) => (prev === index ? null : index));
    triggerBurst();
  };

  const handleRailJump = (chapterIndex: number) => {
    const labelMap = ["wait", "events", "compress", "lump"];
    const label = labelMap[chapterIndex];
    const st = stRef.current;
    if (!st || !label) return;
    const targetY = st.labelToScroll(label);
    scrollTo(targetY, { duration: 1.2 });
    triggerBurst();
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
    setBurstSignal((s) => s + 1);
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
    setBurstSignal((s) => s + 1);
  };

  const handleSelectQuote = () => {
    scrollTo("#contact", { offset: -64, duration: 0.95 });
  };

  const activeChapter =
    CONCEPT_2_COPY.chapters[activeChapterIdx] ?? CONCEPT_2_COPY.chapters[0];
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

  // =========================================================================
  // 1. STATIC / PRE-HYDRATION / REDUCED-MOTION FALLBACK
  // =========================================================================
  if (mode === "static") {
    return (
      <section
        aria-label="Concept 2: Future Payouts to Immediate Liquidity"
        className="relative pt-16 bg-[#0B192C] text-[#F8F7F4]"
      >
        <div className="relative overflow-hidden border-b border-[#C5A059]/25">
          <Image
            src={MIAMI_ASSETS.concept2NeonGold}
            alt="Kaseya Center and Downtown Miami illuminated across Biscayne Bay"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-72"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0B192C]/82 via-[#0B192C]/58 to-[#0B192C]"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-12 py-16 space-y-8">
            <Eyebrow>{CONCEPT_2_COPY.eyebrow}</Eyebrow>
            <h1 className="font-serif-display text-4xl sm:text-6xl font-normal max-w-3xl leading-[1.04]">
              Your settlement pays out over decades. Bring your future forward.
            </h1>

            <div className="glass-vault border border-[#C5A059]/30 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 tabular-nums">
                <span className="text-sm text-[#F8F7F4]/80">
                  {totalPayments} Periodic Payments ({formatCurrency(monthly)}/mo ×{" "}
                  {years} yrs)
                </span>
                <span className="text-sm font-semibold text-[#C5A059]">
                  Illustrative Lump Sum: {formatCurrency(illustrativeLumpSum)}
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {CONCEPT_2_COPY.chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="space-y-1.5 border-l border-[#C5A059]/45 pl-4"
                  >
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059]">
                      {ch.code} · {ch.shortLabel}
                    </p>
                    <h2 className="font-serif-display text-2xl">{ch.headline}</h2>
                    <p className="text-xs text-[#F8F7F4]/75 leading-relaxed">
                      {ch.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 items-center border border-[#C5A059]/40 bg-[#121619]/90 p-6 sm:p-8">
              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="static-monthly"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C5A059] mb-1.5"
                  >
                    Monthly Payment ($)
                  </label>
                  <input
                    id="static-monthly"
                    type="number"
                    min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                    max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                    value={monthly}
                    onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                    className="w-full border border-[#F8F7F4]/25 bg-[#0B192C] px-4 py-2.5 text-base tabular-nums text-[#F8F7F4] focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="static-years"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C5A059] mb-1.5"
                  >
                    Years Left
                  </label>
                  <input
                    id="static-years"
                    type="number"
                    min={ILLUSTRATIVE_ESTIMATOR.minYears}
                    max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                    value={years}
                    onChange={(e) => handleYearsChange(Number(e.target.value))}
                    className="w-full border border-[#F8F7F4]/25 bg-[#0B192C] px-4 py-2.5 text-base tabular-nums text-[#F8F7F4] focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4">
                <div className="lg:text-right">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059]">
                    Illustrative Estimate (Not an Offer)
                  </p>
                  <p className="font-serif-display text-4xl tabular-nums text-[#F8F7F4]">
                    {formatCurrency(illustrativeLumpSum)}
                  </p>
                </div>
                <Button variant="gold" onClick={handleSelectQuote}>
                  {CONCEPT_2_COPY.ctaLabel} →
                </Button>
              </div>
            </div>

            <ComplianceNote surface="dark" includeIllustrative />
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. MOBILE VIEW (< 768px): Interactive Controls + Pinned 3D WebGL Stage
  // =========================================================================
  if (mode === "mobile") {
    return (
      <section
        aria-label="Concept 2 Mobile 3D Liquidity Experience"
        className="relative pt-16 pb-20 bg-[#0B192C] text-[#F8F7F4]"
      >
        {/* Top Interactive Control & 3D Topology Deck (outside pin) */}
        <div className="px-4 py-5 border-b border-[#C5A059]/25 bg-[#121619] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Eyebrow>3D Liquidity Engine</Eyebrow>
            <button
              type="button"
              onClick={triggerBurst}
              className="focus-ring border border-[#C5A059]/60 bg-[#0B192C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DFBE78]"
            >
              Pulse 3D · {burstCount}
            </button>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="3D formation">
            {FORMATION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={formation === opt.id}
                onClick={() => handleFormationSelect(opt.id)}
                className={`flex-1 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] border transition-colors ${
                  formation === opt.id
                    ? "border-[#DFBE78] bg-[#C5A059] text-[#0B192C]"
                    : "border-[#C5A059]/30 bg-[#0B192C]/80 text-[#F8F7F4]/75"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="mobile-monthly"
                className="block text-[10px] uppercase tracking-[0.14em] text-[#C5A059] mb-1"
              >
                Monthly ($)
              </label>
              <input
                id="mobile-monthly"
                type="number"
                min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                value={monthly}
                onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                className="w-full border border-[#F8F7F4]/25 bg-[#0B192C] px-3 py-2 text-sm tabular-nums text-[#F8F7F4]"
              />
            </div>
            <div>
              <label
                htmlFor="mobile-years"
                className="block text-[10px] uppercase tracking-[0.14em] text-[#C5A059] mb-1"
              >
                Years Left
              </label>
              <input
                id="mobile-years"
                type="number"
                min={ILLUSTRATIVE_ESTIMATOR.minYears}
                max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                value={years}
                onChange={(e) => handleYearsChange(Number(e.target.value))}
                className="w-full border border-[#F8F7F4]/25 bg-[#0B192C] px-3 py-2 text-sm tabular-nums text-[#F8F7F4]"
              />
            </div>
          </div>
          <p className="text-[10px] text-[#F8F7F4]/60">
            Illustrative only — not an offer ({totalPayments} 3D bars)
          </p>
        </div>

        {/* 300vh Pinned 3D Mobile Stage */}
        <div
          ref={mobilePinRef}
          className="liq-mobile-pin relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#0B192C]"
        >
          <div ref={mobileBgWaitRef} className="absolute inset-0 z-0 pointer-events-none">
            <Image
              src={MIAMI_ASSETS.concept2NeonGold}
              alt="Kaseya Center and Downtown Miami at night illuminated in gold"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
          <div
            ref={mobileBgFinaleRef}
            className="absolute inset-0 z-0 pointer-events-none opacity-0"
          >
            <Image
              src={MIAMI_ASSETS.concept2Finale}
              alt="Kaseya Center and Downtown Miami glowing across Biscayne Bay"
              fill
              loading="eager"
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
          <div
            className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#0B192C]/85 via-[#0B192C]/25 to-[#0B192C]/92"
            aria-hidden="true"
          />

          {/* True Interactive 3D WebGL Canvas */}
          <div className="absolute inset-0 z-10 pointer-events-auto">
            <Liquidity3DStage
              totalPayments={totalPayments}
              monthly={monthly}
              formation={formation}
              progressRef={progressRef}
              velocityRef={velocityRef}
              burstSignal={burstSignal}
              focusedMilestoneIndex={focusedMilestoneIndex}
              compact
              reducedMotion={reducedMotion}
              onCoreClick={handleCoreClick}
            />
          </div>

          {/* Mobile HUD */}
          <div className="pointer-events-none relative z-20 flex h-full flex-col justify-between px-5 py-6">
            <div ref={headlineWrapRef} className="space-y-2 glass-vault border border-[#C5A059]/25 p-4">
              <Eyebrow>{activeChapter.eyebrow}</Eyebrow>
              <h1 className="font-serif-display text-3xl leading-tight">
                {activeChapter.headline}
              </h1>
              <p className="text-xs text-[#F8F7F4]/80 tabular-nums">
                {formatCurrency(monthly)} / mo · {displayPaymentCount} / {totalPayments} payments
              </p>
            </div>

            <div
              ref={mobileOrbCardRef}
              className="pointer-events-auto glass-vault border border-[#DFBE78]/55 p-4 text-center space-y-1.5"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFBE78]">
                Illustrative Valuation · Not an Offer
              </span>
              <span className="block font-serif-display text-3xl font-semibold tabular-nums text-[#F8F7F4]">
                {formatCurrency(displayLumpCounter || illustrativeLumpSum)}
              </span>
              <p className="text-[10px] text-[#F8F7F4]/72 leading-snug">
                {COMPLIANCE_DISCLOSURES.courtApprovalShort}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Full-Width Bottom Mobile CTA */}
        <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#C5A059]/30 bg-[#0B192C]/95 backdrop-blur-md px-3 py-2.5">
          <div className="flex items-center gap-2">
            <MagneticButton
              variant="gold"
              className="flex-1 py-3 text-xs"
              onClick={handleSelectQuote}
            >
              {CONCEPT_2_COPY.ctaLabel} →
            </MagneticButton>
            <a
              href={FIRM_META.phoneHref}
              aria-label={`Call ${FIRM_META.phoneDisplay}`}
              className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center border border-[#C5A059] text-[#C5A059]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </a>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. DESKTOP VIEW (>= 768px): 540vh Pinned 3D WebGL + Interactive Kinetic HUD
  // =========================================================================
  return (
    <section
      ref={stageRef}
      aria-label="Concept 2: 3D Future Payouts to Immediate Liquidity"
      className="liq relative h-screen w-full overflow-hidden bg-[#0B192C] text-[#F8F7F4]"
    >
      {/* Top Laser Progress Bar */}
      <div className="pointer-events-none fixed top-16 inset-x-0 z-30 h-[2px] bg-[#C5A059]/15">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#8A6A32] via-[#DFBE78] to-[#FFF2C9] shadow-[0_0_12px_rgba(223,190,120,0.8)]"
        />
      </div>

      {/* 4 Layered Kaseya Center & Downtown Miami Codex CLI Backdrops */}
      <div
        ref={bgWaitRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.78]"
      >
        <Image
          src={MIAMI_ASSETS.concept2NeonGold}
          alt="Kaseya Center waterfront arena and Downtown Miami skyline illuminated in champagne gold at twilight"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        ref={bgEventsRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0"
      >
        <Image
          src={MIAMI_ASSETS.concept2Waiting}
          alt="Biscayne Bay waterfront overlooking Kaseya Center at twilight blue hour"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        ref={bgCompressRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0"
      >
        <Image
          src={MIAMI_ASSETS.concept2Compression}
          alt="Elevated twilight aerial sweep over Kaseya Center and Downtown Miami illuminated in gold"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        ref={bgFinaleRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0"
      >
        <Image
          src={MIAMI_ASSETS.concept2Finale}
          alt="Kaseya Center and Downtown Miami skyline mirrored across calm Biscayne Bay"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Architectural Grid & Atmospheric Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.09] bg-[linear-gradient(to_right,#C5A059_1px,transparent_1px),linear-gradient(to_bottom,#C5A059_1px,transparent_1px)] bg-[size:80px_80px]"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[42%] z-0 bg-gradient-to-b from-[#0B192C]/88 via-[#0B192C]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] z-0 bg-gradient-to-t from-[#0B192C]/92 via-[#0B192C]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Sweeping Champagne-Gold Compression Flare Beam */}
      <div
        ref={beamRef}
        aria-hidden="true"
        className="liq__beam pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 bg-gradient-to-r from-transparent via-[#DFBE78]/26 to-transparent"
      />

      {/* Interactive True 3D Three.js Stage */}
      <div className="absolute inset-0 z-10 pointer-events-auto">
        <Liquidity3DStage
          totalPayments={totalPayments}
          monthly={monthly}
          formation={formation}
          progressRef={progressRef}
          velocityRef={velocityRef}
          burstSignal={burstSignal}
          focusedMilestoneIndex={focusedMilestoneIndex}
          reducedMotion={reducedMotion}
          onCoreClick={handleCoreClick}
        />
      </div>

      {/* Top Interactive Kinetic HUD (pointer-events-none wrapper preserves 3D canvas clicks) */}
      <div className="pointer-events-none relative z-20 mx-auto max-w-[1440px] px-8 lg:px-14 pt-20 flex items-start justify-between gap-6">
        <div
          ref={headlineWrapRef}
          className="max-w-xl glass-vault border border-[#C5A059]/30 px-6 py-5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-4">
            <Eyebrow>{activeChapter.eyebrow}</Eyebrow>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFBE78]/85 tabular-nums">
              Chapter {activeChapter.code} / 04
            </span>
          </div>
          <h1
            aria-label={activeChapter.headline}
            className="font-serif-display text-3xl lg:text-5xl font-normal leading-[1.04] text-[#F8F7F4] [perspective:800px]"
          >
            {activeChapter.headline.split(" ").map((word, idx) => (
              <span
                key={`${activeChapter.id}-${idx}`}
                className="inline-block overflow-hidden mr-[0.26em] align-top"
              >
                <span className="c2-word inline-block origin-bottom">{word}</span>
              </span>
            ))}
          </h1>
          <p className="text-xs lg:text-sm text-[#F8F7F4]/80 max-w-lg leading-relaxed">
            {activeChapter.body}
          </p>
        </div>

        {/* Right Interactive 3D Formation Controls + Live Payment Counter */}
        <div className="pointer-events-auto flex flex-col items-end gap-3 shrink-0">
          <div className="glass-vault border border-[#C5A059]/35 px-4 py-3 flex items-center gap-3">
            <div
              className="flex items-center gap-1"
              role="group"
              aria-label="3D geometry formation"
            >
              {FORMATION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={formation === opt.id}
                  onClick={() => handleFormationSelect(opt.id)}
                  className={`focus-ring px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] border transition-all cursor-pointer ${
                    formation === opt.id
                      ? "border-[#DFBE78] bg-[#C5A059] text-[#0B192C] shadow-[0_0_16px_rgba(197,160,89,0.5)]"
                      : "border-[#C5A059]/30 bg-[#0B192C]/70 text-[#F8F7F4]/78 hover:border-[#C5A059] hover:text-[#DFBE78]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-[#C5A059]/30" aria-hidden="true" />

            <button
              type="button"
              onClick={triggerBurst}
              className="focus-ring inline-flex items-center gap-1.5 border border-[#DFBE78]/65 bg-[#0B192C]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DFBE78] hover:bg-[#C5A059] hover:text-[#0B192C] transition-colors cursor-pointer tabular-nums"
            >
              <span>Pulse 3D Core</span>
              <span className="px-1.5 py-0.5 bg-[#C5A059]/20 text-[9px]">
                {burstCount}
              </span>
            </button>
          </div>

          <div className="glass-vault border border-[#C5A059]/30 px-5 py-3.5 text-right tabular-nums min-w-[240px]">
            <div className="flex items-center justify-end gap-3 text-[10px] uppercase tracking-[0.18em] text-[#C5A059]">
              <span>Payments Remaining</span>
              <span className="text-[#F8F7F4]/55">
                {ILLUSTRATIVE_ESTIMATOR.startYear}–{ILLUSTRATIVE_ESTIMATOR.startYear + years}
              </span>
            </div>
            <p className="font-serif-display text-3xl lg:text-4xl text-[#F8F7F4] mt-0.5">
              {displayPaymentCount}{" "}
              <span className="font-sans text-xs font-medium text-[#F8F7F4]/55">
                / {totalPayments}
              </span>
            </p>
            <p className="text-[11px] text-[#F8F7F4]/72 mt-0.5">
              {formatCurrency(monthly)} / month · Drag mouse to orbit 3D
            </p>
          </div>
        </div>
      </div>

      {/* Chapter 02 Life-Event Interactive 3D TiltCards (docked cleanly above bottom bar) */}
      <div
        ref={eventsRef}
        className="pointer-events-none absolute inset-x-0 bottom-[132px] z-20 px-8 lg:px-14"
      >
        <div className="mx-auto max-w-4xl grid grid-cols-3 gap-4">
          {CONCEPT_2_COPY.lifeEvents.map((ev, idx) => (
            <div key={ev.id} className="liq__event pointer-events-auto">
              <TiltCard
                onClick={() => handleMilestoneInteract(idx)}
                active={focusedMilestoneIndex === idx}
                ariaLabel={`Highlight ${ev.label} in 3D timeline`}
                className="px-4 py-3 text-left"
              >
                <div className="flex items-center justify-between gap-2 tabular-nums">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFBE78]">
                    Year {ILLUSTRATIVE_ESTIMATOR.startYear + Math.min(years, ev.yearOffset)}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#F8F7F4]/55">
                    {focusedMilestoneIndex === idx ? "Focused ✦" : "Inspect 3D"}
                  </span>
                </div>
                <p className="font-serif-display text-lg text-[#F8F7F4] mt-1">
                  {ev.label}
                </p>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>

      {/* Chapter 04 Capital Singularity Valuation Overlay + Magnetic CTA */}
      <div
        ref={ctaWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-[122px] z-30 flex justify-center px-6"
      >
        <div className="pointer-events-auto w-full max-w-xl">
          <TiltCard maxTilt={6} className="px-6 py-5 text-center space-y-2.5">
            <div className="flex items-center justify-center gap-3">
              <Eyebrow>Capital Singularity · Illustrative Value</Eyebrow>
            </div>
            <p className="font-serif-display text-4xl lg:text-5xl font-semibold tabular-nums text-[#DFBE78] drop-shadow-[0_0_24px_rgba(223,190,120,0.45)]">
              {formatCurrency(displayLumpCounter || illustrativeLumpSum)}
            </p>
            <p className="text-xs text-[#F8F7F4]/85">{CONCEPT_2_COPY.ctaPrompt}</p>
            <div className="pt-1 flex justify-center">
              <MagneticButton variant="gold" onClick={handleSelectQuote}>
                {CONCEPT_2_COPY.ctaLabel} →
              </MagneticButton>
            </div>
            <p className="text-[10px] text-[#F8F7F4]/72 leading-snug max-w-md mx-auto">
              Illustrative only — not an offer. {COMPLIANCE_DISCLOSURES.courtApprovalShort}
            </p>
          </TiltCard>
        </div>
      </div>

      {/* Bottom Interactive Inline Estimator Dock (Sliders + Numbers + Live 3D Re-seed) */}
      <div className="pointer-events-none absolute bottom-3 inset-x-0 z-30 px-6 lg:px-14">
        <div className="pointer-events-auto mx-auto max-w-6xl glass-vault border border-[#C5A059]/40 px-5 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-6">
            <div className="flex-1 min-w-[200px] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="desktop-monthly"
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A059] whitespace-nowrap"
                >
                  Monthly Payment
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-[#C5A059]">$</span>
                  <input
                    id="desktop-monthly"
                    type="number"
                    min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                    max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                    step={50}
                    value={monthly}
                    onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                    className="focus-ring w-20 border border-[#F8F7F4]/25 bg-[#0B192C] px-2 py-0.5 text-xs tabular-nums text-[#F8F7F4]"
                  />
                </div>
              </div>
              <input
                aria-label="Monthly Payment Slider"
                type="range"
                min={ILLUSTRATIVE_ESTIMATOR.minMonthly}
                max={ILLUSTRATIVE_ESTIMATOR.maxMonthly}
                step={50}
                value={monthly}
                onChange={(e) => handleMonthlyChange(Number(e.target.value))}
                style={{ ["--slider-pct" as string]: `${monthlyPct}%` }}
                className="gold-slider"
              />
            </div>

            <div className="flex-1 min-w-[170px] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="desktop-years"
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A059] whitespace-nowrap"
                >
                  Years Remaining
                </label>
                <input
                  id="desktop-years"
                  type="number"
                  min={ILLUSTRATIVE_ESTIMATOR.minYears}
                  max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                  step={1}
                  value={years}
                  onChange={(e) => handleYearsChange(Number(e.target.value))}
                  className="focus-ring w-14 border border-[#F8F7F4]/25 bg-[#0B192C] px-2 py-0.5 text-xs tabular-nums text-[#F8F7F4]"
                />
              </div>
              <input
                aria-label="Years Remaining Slider"
                type="range"
                min={ILLUSTRATIVE_ESTIMATOR.minYears}
                max={ILLUSTRATIVE_ESTIMATOR.maxYears}
                step={1}
                value={years}
                onChange={(e) => handleYearsChange(Number(e.target.value))}
                style={{ ["--slider-pct" as string]: `${yearsPct}%` }}
                className="gold-slider"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 tabular-nums shrink-0 border-l border-[#C5A059]/25 pl-4">
            <div className="text-right">
              <span className="block text-[9px] uppercase tracking-[0.14em] text-[#F8F7F4]/62">
                Illustrative only · Not an offer ({totalPayments} 3D bars)
              </span>
              <span className="text-sm font-semibold text-[#DFBE78]">
                Est. Value: {formatCurrency(illustrativeLumpSum)}
              </span>
            </div>
            <MagneticButton
              variant="gold"
              className="px-4 py-2 text-[11px]"
              onClick={handleSelectQuote}
            >
              Quote →
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Right-Edge 4-Chapter Interactive Progress Rail */}
      <aside
        aria-label="Timeline chapters"
        className="pointer-events-auto absolute right-5 lg:right-8 top-[54%] -translate-y-1/2 z-30 hidden md:flex flex-col items-end gap-2.5 glass-vault border border-[#C5A059]/30 px-4 py-3"
      >
        {CONCEPT_2_COPY.chapters.map((ch, idx) => {
          const active = idx === activeChapterIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleRailJump(idx)}
              aria-current={active ? "step" : undefined}
              className="focus-ring group flex items-center gap-3 cursor-pointer py-1"
            >
              <span
                className={`text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? "text-[#DFBE78] font-semibold"
                    : "text-[#F8F7F4]/50 group-hover:text-[#F8F7F4]/90"
                }`}
              >
                {ch.code} · {ch.shortLabel}
              </span>
              <span
                aria-hidden="true"
                className={`block h-px transition-all duration-300 ${
                  active
                    ? "w-7 bg-[#DFBE78] shadow-[0_0_8px_#DFBE78]"
                    : "w-3 bg-[#F8F7F4]/35 group-hover:w-5 group-hover:bg-[#C5A059]/75"
                }`}
              />
            </button>
          );
        })}
      </aside>
    </section>
  );
}
