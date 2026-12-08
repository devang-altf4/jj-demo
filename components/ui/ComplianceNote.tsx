import { COMPLIANCE_DISCLOSURES } from "@/content/figures";

interface ComplianceNoteProps {
  surface?: "dark" | "light";
  includeIllustrative?: boolean;
  unboxed?: boolean;
  className?: string;
}

export function ComplianceNote({
  surface = "dark",
  includeIllustrative = false,
  unboxed = false,
  className = "",
}: ComplianceNoteProps) {
  const containerStyles = unboxed
    ? "border-t border-white/15 pt-4 text-xs leading-relaxed"
    : `border px-4 py-3 text-xs leading-relaxed ${
        surface === "dark"
          ? "border-[#C5A059]/25 bg-[#121619]/60"
          : "border-[#0B192C]/15 bg-[#EFECE6]"
      }`;
  const headingColor =
    surface === "dark" ? "text-[#C5A059]" : "text-[#6D5220]";
  const bodyColor =
    surface === "dark" ? "text-[#F8F7F4]/72" : "text-[#121619]/80";

  return (
    <aside
      aria-label="Regulatory and illustrative disclosures"
      className={`${containerStyles} ${className}`}
    >
      <p className={`font-semibold uppercase tracking-[0.14em] mb-1 ${headingColor}`}>
        Regulatory &amp; Court-Approval Notice
      </p>
      <p className={bodyColor}>{COMPLIANCE_DISCLOSURES.courtApprovalShort}</p>
      {includeIllustrative && (
        <p className={`mt-1.5 ${bodyColor}`}>
          {COMPLIANCE_DISCLOSURES.estimatorIllustrative}
        </p>
      )}
    </aside>
  );
}
