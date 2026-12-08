import type { SVGProps } from "react";

interface MonogramProps extends SVGProps<SVGSVGElement> {
  size?: number;
  variant?: "dark" | "light";
}

export function Monogram({
  size = 44,
  variant = "dark",
  className = "",
  ...rest
}: MonogramProps) {
  const fillBg = variant === "dark" ? "#0B192C" : "#F8F7F4";
  const textFill = variant === "dark" ? "#F8F7F4" : "#0B192C";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <circle cx="32" cy="32" r="30.5" fill={fillBg} stroke="#C5A059" strokeWidth="1.25" />
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="#C5A059"
        strokeOpacity="0.35"
        strokeWidth="0.75"
      />
      <path
        d="M32 10V14M32 50V54M10 32H14M50 32H54"
        stroke="#C5A059"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill={textFill}
        fontFamily="var(--font-cormorant), Georgia, serif"
        fontSize="19"
        fontWeight="500"
        letterSpacing="0.06em"
      >
        J&amp;J
      </text>
    </svg>
  );
}
