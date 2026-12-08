"use client";

import { useRef, useState, type ReactNode, type MouseEvent, type KeyboardEvent } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
  onClick?: () => void;
  active?: boolean;
  ariaLabel?: string;
}

export function TiltCard({
  children,
  className = "",
  maxTilt = 11,
  glowColor = "rgba(223, 190, 120, 0.28)",
  onClick,
  active = false,
  ariaLabel,
}: TiltCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 2 * maxTilt;
    const rx = (0.5 - py) * 2 * maxTilt;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  const transformStyle = reducedMotion
    ? undefined
    : `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(${
        tilt.hovered || active ? 1.02 : 1
      }, ${tilt.hovered || active ? 1.02 : 1}, 1)`;

  return (
    <div
      ref={cardRef}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      aria-pressed={onClick ? active : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle,
        transition: tilt.hovered
          ? "transform 110ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease",
        transformStyle: "preserve-3d",
      }}
      className={`group relative overflow-hidden glass-vault border ${
        active
          ? "border-[#DFBE78] shadow-[0_0_32px_rgba(197,160,89,0.34)]"
          : "border-[#C5A059]/30 hover:border-[#C5A059]/75"
      } ${onClick ? "cursor-pointer focus-ring" : ""} ${className}`}
    >
      {/* Pointer-tracked radial gold specular glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovered || active ? 1 : 0,
          background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 72%)`,
        }}
      />

      {/* Illuminated metallic corner brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#C5A059]/65 group-hover:border-[#DFBE78] transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#C5A059]/65 group-hover:border-[#DFBE78] transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#C5A059]/65 group-hover:border-[#DFBE78] transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#C5A059]/65 group-hover:border-[#DFBE78] transition-colors"
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
