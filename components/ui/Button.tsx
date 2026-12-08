import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "gold" | "navy" | "ghost-ivory" | "ghost-navy";

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  gold: "bg-[#C5A059] text-[#0B192C] hover:bg-[#D4B370] border border-[#C5A059]",
  navy: "bg-[#0B192C] text-[#F8F7F4] hover:bg-[#162944] border border-[#0B192C]",
  "ghost-ivory":
    "bg-transparent text-[#F8F7F4] border border-[#F8F7F4]/35 hover:border-[#C5A059] hover:text-[#C5A059]",
  "ghost-navy":
    "bg-transparent text-[#0B192C] border border-[#0B192C]/35 hover:border-[#0B192C] hover:bg-[#0B192C]/5",
};

const BASE_CLASSES =
  "focus-ring inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

interface CommonProps {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    external?: boolean;
  };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "gold", className = "", children, ...rest } = props;
  const classes = `${BASE_CLASSES} ${VARIANT_STYLES[variant]} ${className}`;

  if (typeof props.href === "string") {
    const { href, external, ...anchorProps } = rest as Omit<
      ButtonAsLink,
      keyof CommonProps
    >;
    if (external || href.startsWith("tel:") || href.startsWith("mailto:")) {
      return (
        <a href={href} className={classes} {...anchorProps}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={buttonProps.type ?? "button"} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
