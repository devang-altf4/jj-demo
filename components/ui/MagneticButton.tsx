"use client";

import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "gold" | "glass";
  className?: string;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  type = "button",
  variant = "gold",
  className = "",
  ariaLabel,
}: MagneticButtonProps) {
  const reducedMotion = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, hovered: false });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 8;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 8;
    setOffset({
      x: Math.max(-8, Math.min(8, dx)),
      y: Math.max(-8, Math.min(8, dy)),
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0, hovered: false });
  };

  const baseStyles =
    variant === "gold"
      ? "bg-gradient-to-r from-[#DFBE78] via-[#C5A059] to-[#B08942] text-[#0B192C] border border-[#F3DEA7]/70 shadow-[0_10px_30px_rgba(197,160,89,0.35)] hover:shadow-[0_14px_40px_rgba(223,190,120,0.52)]"
      : "bg-[#0B192C]/82 text-[#F8F7F4] border border-[#C5A059]/60 backdrop-blur-md hover:border-[#DFBE78] hover:text-[#DFBE78]";

  return (
    <button
      ref={btnRef}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition: offset.hovered
          ? "transform 100ms ease-out, box-shadow 220ms ease"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease",
      }}
      className={`focus-ring group relative inline-flex items-center justify-center gap-2 overflow-hidden px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer select-none ${baseStyles} ${className}`}
    >
      {/* Sweeping metallic gold light sheen */}
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 group-hover:opacity-100 group-hover:[animation:gold-shimmer_0.9s_ease_forwards]"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
