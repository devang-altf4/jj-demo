"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { computeNightStageRect } from "@/lib/nightStageGeometry";
import {
  ROOFTOP_SLICES,
  type InstitutionalSliceId,
  type RooftopNavSlice,
} from "@/content/institutional";

interface NightRooftopPieProps {
  /** 0..1 visibility as the aerial flight arrives over the circular rooftop */
  reveal: number;
  /** Interactive once settled onto the rooftop */
  interactive: boolean;
  onHoverSlice?: (slice: RooftopNavSlice | null) => void;
}

const CX = 250;
const CY = 250;
// Clean seamless full-radius sectors sitting flush inside the 250px building circumference
const OUTER_R = 248.5;
const INNER_R = 76;
const SLICE_COUNT = ROOFTOP_SLICES.length;
const SLICE_STEP = (Math.PI * 2) / SLICE_COUNT;
const START_OFFSET = -Math.PI / 2 - SLICE_STEP / 2;

function polar(r: number, angle: number) {
  return {
    x: CX + Math.cos(angle) * r,
    y: CY + Math.sin(angle) * r,
  };
}

function createWedgePath(startAngle: number, endAngle: number): string {
  const p1 = polar(OUTER_R, startAngle);
  const p2 = polar(OUTER_R, endAngle);
  const p3 = polar(INNER_R, endAngle);
  const p4 = polar(INNER_R, startAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${OUTER_R} ${OUTER_R} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${INNER_R} ${INNER_R} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function createOuterArcPath(startAngle: number, endAngle: number): string {
  const p1 = polar(OUTER_R - 0.5, startAngle);
  const p2 = polar(OUTER_R - 0.5, endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${OUTER_R - 0.5} ${OUTER_R - 0.5} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

// Exact symmetric visual centroids for each of the 5 annular sectors (INNER_R=76, OUTER_R=248.5)
// Guarantees equal horizontal & vertical breathing room from the inner hub, outer rim, and side seams
const SECTOR_LABEL_COORDS: readonly { x: number; y: number }[] = [
  { x: 250, y: 92 },   // 0: Portfolio (top center)
  { x: 398, y: 202 },  // 1: Real Estate (upper-right, centered between inner ring x=308 and outer rim x=493)
  { x: 348, y: 374 },  // 2: Settlements (lower-right, centered between vertical seam x=250 and outer curve x=460)
  { x: 152, y: 374 },  // 3: Careers (lower-left, exact mirror of Settlements)
  { x: 102, y: 202 },  // 4: About (upper-left, exact mirror of Real Estate)
];

const SLICE_GEOMETRIES = ROOFTOP_SLICES.map((slice, idx) => {
  const start = START_OFFSET + idx * SLICE_STEP;
  const end = START_OFFSET + (idx + 1) * SLICE_STEP;
  const labelPos = SECTOR_LABEL_COORDS[idx] ?? polar((INNER_R + OUTER_R) * 0.494, (start + end) / 2);

  return {
    slice,
    wedgePath: createWedgePath(start, end),
    outerArcPath: createOuterArcPath(start + 0.008, end - 0.008),
    labelX: labelPos.x,
    labelY: labelPos.y,
  };
});

/**
 * Simple, Sleek, Classy Minimalist Rooftop Dial:
 * - Locked 1:1 to the real building's glowing circumference via ResizeObserver on clientWidth/clientHeight.
 * - Zero sci-fi/gaming ticks, zero neon glow blooms, zero cluttered rings.
 * - Calm matte obsidian frosted glass, ultra-fine hairline dividers, refined Cormorant Garamond
 *   editorial typography, and silky zero-jitter -5px elevation on hover.
 */
export function NightRooftopPie({
  reveal,
  interactive,
  onHoverSlice,
}: NightRooftopPieProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [geom, setGeom] = useState<{ cx: number; cy: number; diam: number }>({
    cx: 720,
    cy: 454,
    diam: 574,
  });
  const [hoveredId, setHoveredId] = useState<InstitutionalSliceId | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    const update = () => {
      const cw = el?.clientWidth || document.documentElement.clientWidth;
      const ch = el?.clientHeight || document.documentElement.clientHeight;
      const rect = computeNightStageRect(cw, ch, 1);
      setGeom({
        cx: rect.roofCx,
        cy: rect.roofCy,
        diam: Math.round(rect.roofDiam),
      });
    };
    update();
    const ro = el ? new ResizeObserver(update) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const diameter = geom.diam;

  const handleEnter = (slice: RooftopNavSlice) => {
    if (!interactive) return;
    setHoveredId(slice.id);
    onHoverSlice?.(slice);
  };

  const handleLeave = () => {
    setHoveredId(null);
    onHoverSlice?.(null);
  };

  const clampedReveal = Math.max(0, Math.min(1, reveal));
  const scale = 0.97 + clampedReveal * 0.03;

  return (
    <div
      ref={containerRef}
      data-night-rooftop-pie="true"
      className="pointer-events-none fixed top-0 left-0 z-20 w-full h-screen supports-[height:100lvh]:h-[100lvh] select-none"
      style={{
        opacity: clampedReveal,
        transition:
          clampedReveal > 0.5
            ? "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "opacity 220ms ease-in",
      }}
    >
      <div
        className="absolute flex items-center justify-center rounded-full"
        style={{
          left: `${geom.cx.toFixed(1)}px`,
          top: `${geom.cy.toFixed(1)}px`,
          width: `${diameter}px`,
          height: `${diameter}px`,
          transform: `translate(-50%, -50%) scale(${scale.toFixed(4)})`,
          transition:
            clampedReveal > 0.5
              ? "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 240ms ease-in",
          // Airy light-mode elevation shadow
          boxShadow: "0 22px 58px rgba(11, 22, 40, 0.18)",
        }}
      >
        {/* Sleek Light-Mode Frosted Alabaster Glass Disc (backdrop-filter disabled while hidden so iOS Safari skips per-frame canvas readback during scroll) */}
        <div
          aria-hidden="true"
          data-pie-disc="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-white/80"
          style={{
            background: "rgba(255, 255, 255, 0.78)",
            backdropFilter: clampedReveal > 0.01 ? "blur(10px)" : "none",
            WebkitBackdropFilter: clampedReveal > 0.01 ? "blur(10px)" : "none",
          }}
        />

        {/* Minimalist Hairline Sector SVG */}
        <svg
          viewBox="0 0 500 500"
          className="relative z-10 h-full w-full overflow-visible"
          role="navigation"
          aria-label="Primary site sections"
        >
          {/* LAYER A: Visual Sectors & Editorial Serif Typography (pointer-events-none -> zero jitter!) */}
          <g className="pointer-events-none">
            {SLICE_GEOMETRIES.map(
              ({ slice, wedgePath, outerArcPath, labelX, labelY }) => {
                const isHovered = hoveredId === slice.id;
                const anotherHovered = hoveredId !== null && !isHovered;

                return (
                  <g
                    key={`visual-${slice.id}`}
                    style={{
                      transform: isHovered
                        ? "translateY(-5px)"
                        : "translateY(0px)",
                      transition:
                        "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
                      opacity: anotherHovered ? 0.5 : 1,
                    }}
                  >
                    <path
                      data-pie-wedge="true"
                      d={wedgePath}
                      fill={
                        isHovered
                          ? "rgba(11, 22, 40, 0.08)"
                          : "rgba(11, 22, 40, 0)"
                      }
                      stroke="rgba(11, 22, 40, 0.16)"
                      strokeWidth="0.85"
                      style={{
                        transition: "fill 240ms ease",
                      }}
                    />

                    {/* Single understated crisp hairline arc on active slice */}
                    <path
                      d={outerArcPath}
                      fill="none"
                      stroke="#0B1628"
                      strokeWidth="1.8"
                      style={{
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 240ms ease",
                      }}
                    />

                    <text
                      data-pie-label="true"
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#0B1628"
                      fontSize={slice.pieLines ? "18" : "20"}
                      fontWeight="500"
                      letterSpacing="0.4"
                      style={{
                        fontFamily: "var(--font-cormorant), Georgia, serif",
                      }}
                    >
                      {slice.pieLines ? (
                        slice.pieLines.map((line, lineIdx) => (
                          <tspan
                            key={line}
                            x={labelX}
                            dy={lineIdx === 0 ? "-0.52em" : "1.12em"}
                          >
                            {line}
                          </tspan>
                        ))
                      ) : (
                        slice.label
                      )}
                    </text>
                  </g>
                );
              }
            )}
          </g>

          {/* LAYER B: Stationary Invisible Hit Sectors (<Link>) — zero hover oscillation */}
          <g
            className={
              interactive ? "pointer-events-auto" : "pointer-events-none"
            }
          >
            {SLICE_GEOMETRIES.map(({ slice, wedgePath }) => (
              <Link
                key={`hit-${slice.id}`}
                href={slice.href}
                data-pie-slice={slice.id}
                aria-label={`${slice.label} — ${slice.tagline}`}
                tabIndex={interactive ? 0 : -1}
                onMouseEnter={() => handleEnter(slice)}
                onMouseLeave={handleLeave}
                onFocus={() => handleEnter(slice)}
                onBlur={handleLeave}
                className="cursor-pointer focus:outline-none"
              >
                <path d={wedgePath} fill="transparent" />
              </Link>
            ))}
          </g>
        </svg>

        {/* Sleek Light-Mode Frosted Alabaster JJ Center Hub */}
        <div
          aria-hidden="true"
          data-pie-hub="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 border border-[#0B1628]/20 shadow-[0_8px_24px_rgba(11,22,40,0.12)]"
          style={{
            width: `${Math.round(diameter * 0.28)}px`,
            height: `${Math.round(diameter * 0.28)}px`,
          }}
        >
          <BrandLogo variant="mark" inverted className="h-[42%] w-auto" />
        </div>
      </div>
    </div>
  );
}
