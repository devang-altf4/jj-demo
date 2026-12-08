"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import {
  COMPLIANCE_DISCLOSURES,
  MIAMI_ASSETS,
  PLACEHOLDER_FIGURES,
  TRACK_COPY,
} from "@/content/figures";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { TiltCard } from "@/components/ui/TiltCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ComplianceNote } from "@/components/ui/ComplianceNote";

const MARQUEE_ROW_1 = [
  "KASEYA CENTER CORRIDOR",
  "BISCAYNE BAY PRINCIPAL DESK",
  "COURT-APPROVED LIQUIDITY",
  "DIRECT CAPITAL UNDERWRITING",
  "DOWNTOWN MIAMI",
];

const MARQUEE_ROW_2 = [
  "STRUCTURED SETTLEMENTS",
  "STATE SSPA COMPLIANCE",
  "IRC §5891 QUALIFIED ORDERS",
  "SINGLE LUMP-SUM DISBURSEMENT",
  "PRIVATE EQUITY STANDARDS",
];

const PLACEHOLDER_METRICS = [
  {
    code: "01",
    label: "Capital Capacity",
    value: PLACEHOLDER_FIGURES.capitalDeployedLabel,
    note: "Illustrative firm figure placeholder",
  },
  {
    code: "02",
    label: "Term Turnaround",
    value: `${PLACEHOLDER_FIGURES.offerHours} hrs`,
    note: "Review speed placeholder",
  },
  {
    code: "03",
    label: "Jurisdictions",
    value: `${PLACEHOLDER_FIGURES.statesLabel} states`,
    note: "Active statutory venues",
  },
  {
    code: "04",
    label: "Closings Completed",
    value: PLACEHOLDER_FIGURES.transactionsLabel,
    note: "Historical volume placeholder",
  },
] as const;

export function Concept2ShowcaseSections() {
  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const marqueeShiftRef = useRef<HTMLDivElement | null>(null);
  const processLineRef = useRef<HTMLDivElement | null>(null);

  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);

  useLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const root = rootRef.current;

    const ctx = gsap.context(() => {
      // 1. Scrubbed Marquee Drift Boost
      if (marqueeShiftRef.current) {
        gsap.to(marqueeShiftRef.current, {
          xPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: marqueeShiftRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }

      // 2. Scrubbed Clip-Path Shutter Reveals + Image Parallax
      const frames = root.querySelectorAll(".c2-parallax-frame");
      frames.forEach((frame, index) => {
        const img = frame.querySelector(".c2-parallax-img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(14% 0% 14% 0%)", opacity: 0.45 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: {
              trigger: frame,
              start: "top 85%",
              end: "top 35%",
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          }
        );

        if (img) {
          gsap.fromTo(
            img,
            { yPercent: index % 2 === 0 ? -7 : 7, scale: 1.12 },
            {
              yPercent: index % 2 === 0 ? 7 : -7,
              scale: 1.03,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      // 3. Staggered 3D Architectural Card Entrance Flips
      const metricCards = root.querySelectorAll(".c2-stagger-card");
      if (metricCards.length) {
        gsap.fromTo(
          metricCards,
          { y: 38, rotateX: 16, autoAlpha: 0 },
          {
            y: 0,
            rotateX: 0,
            autoAlpha: 1,
            stagger: 0.09,
            duration: 0.7,
            ease: "expo.out",
            scrollTrigger: {
              trigger: metricCards[0],
              start: "top 86%",
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 4. Scrubbed Horizontal Gold Connector Beam + Step Cards
      if (processLineRef.current) {
        gsap.fromTo(
          processLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "#settlement-process",
              start: "top 78%",
              end: "top 32%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const stepCards = root.querySelectorAll(".c2-process-card");
      if (stepCards.length) {
        gsap.fromTo(
          stepCards,
          { y: 42, scale: 0.94, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            stagger: 0.12,
            duration: 0.75,
            ease: "back.out(1.3)",
            scrollTrigger: {
              trigger: "#settlement-process",
              start: "top 75%",
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="bg-[#0B192C] text-[#F8F7F4]">
      {/* 1. Dual-Direction Infinite Kinetic Marquee Ribbon */}
      <section
        aria-label="Miami Institutional Liquidity Ticker"
        className="relative overflow-hidden border-y border-[#C5A059]/30 bg-[#081220] py-5"
      >
        <div ref={marqueeShiftRef} className="space-y-3 will-change-transform">
          <div className="overflow-hidden">
            <div className="animate-marquee-left items-center gap-8 whitespace-nowrap">
              {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
                <span
                  key={`r1-${idx}`}
                  className="inline-flex items-center gap-8 font-serif-display text-xl sm:text-2xl tracking-[0.06em] text-[#DFBE78]"
                >
                  <span>{item}</span>
                  <span aria-hidden="true" className="text-xs text-[#C5A059]/60">
                    ◆
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden">
            <div className="animate-marquee-right items-center gap-8 whitespace-nowrap">
              {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => (
                <span
                  key={`r2-${idx}`}
                  className="inline-flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F8F7F4]/68"
                >
                  <span>{item}</span>
                  <span aria-hidden="true" className="text-[8px] text-[#C5A059]">
                    ●
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive 3D Miami Vault & Kaseya Penthouse Parallax Showcase */}
      <section className="relative overflow-hidden px-5 sm:px-8 lg:px-12 py-20 sm:py-24 bg-[radial-gradient(circle_at_20%_20%,rgba(197,160,89,0.12),transparent_45%),#0B192C]">
        <div className="mx-auto max-w-6xl space-y-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <Eyebrow>Downtown Miami · Principal Capital Architecture</Eyebrow>
              <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.03] text-[#F8F7F4]">
                Anchored overlooking Biscayne Bay and Kaseya Center.
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm sm:text-base text-[#F8F7F4]/78 leading-relaxed">
                Instead of decades of fragmented annuity checks, J&amp;J Equity
                Group structures direct, transparent, court-approved buyouts backed
                by dedicated South Florida private capital.
              </p>
            </div>
          </div>

          {/* Twin Scrubbed Parallax Frames Using New Codex CLI Assets */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="c2-parallax-frame relative h-72 sm:h-96 w-full overflow-hidden border border-[#C5A059]/40 bg-[#121619]">
                <Image
                  src={MIAMI_ASSETS.concept2PenthouseDusk}
                  alt="Elevated golden dusk view from Downtown Miami penthouse terrace overlooking Kaseya Center and Biscayne Bay"
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="c2-parallax-img object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/90 via-transparent to-[#0B192C]/25"
                />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFBE78]">
                      Biscayne Corridor View
                    </span>
                    <p className="font-serif-display text-2xl text-[#F8F7F4]">
                      Kaseya Center · Downtown Miami
                    </p>
                  </div>
                  <span className="border border-[#C5A059]/45 bg-[#0B192C]/80 backdrop-blur-sm px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#DFBE78]">
                    Miami Headquarters
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="c2-parallax-frame relative h-72 sm:h-96 w-full overflow-hidden border border-[#C5A059]/40 bg-[#121619]">
                <Image
                  src={MIAMI_ASSETS.concept2VaultSculpture}
                  alt="Sculpted champagne gold bullion monoliths and obsidian vault architecture bathed in golden light"
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="c2-parallax-img object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/92 via-[#0B192C]/20 to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFBE78]">
                    Principal Balance Sheet
                  </span>
                  <p className="font-serif-display text-2xl text-[#F8F7F4]">
                    Direct Underwriting Reserve
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Interactive 3D-Tilt Placeholder Plaques */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 [perspective:1000px]">
            {PLACEHOLDER_METRICS.map((item) => (
              <div key={item.code} className="c2-stagger-card">
                <TiltCard className="p-6 h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#DFBE78]">
                      {item.label}
                    </span>
                    <span className="tabular-nums text-xs text-[#C5A059]/60">
                      {item.code}
                    </span>
                  </div>
                  <p className="font-serif-display text-3xl sm:text-4xl text-[#F8F7F4] tabular-nums mt-3">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-[#F8F7F4]/60 mt-2">{item.note}</p>
                </TiltCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive 3D Court-Approved Settlement Process */}
      <section
        id="settlement-process"
        className="relative overflow-hidden bg-[#121619] text-[#F8F7F4] border-t border-[#C5A059]/30 px-5 sm:px-8 lg:px-12 py-20 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(197,160,89,0.14),transparent_60%)]"
        />

        <div className="relative z-10 mx-auto max-w-6xl space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <Eyebrow>Structured Settlements · Process Architecture</Eyebrow>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-normal leading-tight">
                Transparent underwriting, judicial review, and direct funding.
              </h2>
            </div>

            <MagneticButton
              variant="gold"
              onClick={() => scrollTo("#contact", { offset: -64, duration: 1.0 })}
            >
              Start Quote Review →
            </MagneticButton>
          </div>

          {/* Animated Laser Connector Bar */}
          <div className="hidden md:block relative h-px bg-[#C5A059]/20">
            <div
              ref={processLineRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#8A6A32] via-[#DFBE78] to-[#F8F7F4] shadow-[0_0_16px_rgba(223,190,120,0.8)]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TRACK_COPY.settlement.steps.map((step, idx) => {
              const isSelected = selectedStepIdx === idx;
              return (
                <div key={step.number} className="c2-process-card">
                  <TiltCard
                    active={isSelected}
                    onClick={() => setSelectedStepIdx(idx)}
                    ariaLabel={`Step ${step.number}: ${step.label}`}
                    className="p-7 h-full space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums font-serif-display text-4xl text-[#DFBE78]">
                        {step.number}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 border ${
                          isSelected
                            ? "border-[#DFBE78] bg-[#C5A059]/20 text-[#DFBE78]"
                            : "border-[#C5A059]/30 text-[#F8F7F4]/55"
                        }`}
                      >
                        {isSelected ? "Active Phase" : "Inspect"}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-[#F8F7F4]">
                      {step.label}
                    </h3>
                    <p className="text-sm text-[#F8F7F4]/76 leading-relaxed">
                      {step.detail}
                    </p>
                  </TiltCard>
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <ComplianceNote surface="dark" includeIllustrative={false} />
            <p className="mt-2 text-[11px] text-[#F8F7F4]/55">
              {COMPLIANCE_DISCLOSURES.counselReview}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
