import type { ReactNode } from "react";

interface EyebrowProps {
  children: ReactNode;
  surface?: "dark" | "light";
  className?: string;
}

export function Eyebrow({
  children,
  surface = "dark",
  className = "",
}: EyebrowProps) {
  const colorClass =
    surface === "dark" ? "text-[#C5A059]" : "text-[#6D5220]";

  return (
    <p
      className={`text-[12px] font-semibold uppercase tracking-[0.18em] leading-snug ${colorClass} ${className}`}
    >
      {children}
    </p>
  );
}
