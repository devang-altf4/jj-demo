import Image from "next/image";

interface BrandLogoProps {
  variant?: "full" | "mark";
  className?: string;
  priority?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  variant = "full",
  className = "",
  priority = false,
  inverted = false,
}: BrandLogoProps) {
  const invertClass = inverted ? "invert" : "";

  if (variant === "mark") {
    return (
      <Image
        src="/brand/jj-mark.png"
        alt="J&J Equity Group Mark"
        width={262}
        height={223}
        priority={priority}
        className={`h-8 w-auto object-contain select-none ${invertClass} ${className}`}
      />
    );
  }

  return (
    <Image
      src="/brand/jj-equity-logo.png"
      alt="J&J Equity Group"
      width={906}
      height={235}
      priority={priority}
      className={`h-8 sm:h-9 w-auto object-contain select-none ${invertClass} ${className}`}
    />
  );
}
