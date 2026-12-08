"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ComplianceNote } from "@/components/ui/ComplianceNote";
import { FIRM_META, type TrackId } from "@/content/figures";

interface ContactSectionProps {
  surface?: "dark" | "light";
  includeIllustrative?: boolean;
  compact?: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const INQUIRY_TRACKS: { id: TrackId; label: string }[] = [
  { id: "real_estate", label: "Real Estate Acquisition" },
  { id: "settlement", label: "Structured Settlement" },
  { id: "special_situations", label: "Special Situations" },
];

export function ContactSection({
  surface = "dark",
  includeIllustrative = false,
  compact = false,
}: ContactSectionProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId>("real_estate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onSelect = (e: Event) => {
      const custom = e as CustomEvent<{ track?: TrackId; prefillNote?: string }>;
      if (custom.detail?.track) {
        setSelectedTrack(custom.detail.track);
      }
      if (custom.detail?.prefillNote) {
        setMessage(custom.detail.prefillNote);
      }
    };

    window.addEventListener("jj_select_inquiry", onSelect);
    return () => {
      window.removeEventListener("jj_select_inquiry", onSelect);
    };
  }, []);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (phone.replace(/\D/g, "").length < 7) {
      next.phone = "Please enter a valid phone number.";
    }
    if (!message.trim() || message.trim().length < 8) {
      next.message = "Please share brief details about your inquiry.";
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const isDark = surface === "dark";
  const sectionBg = isDark
    ? "bg-[#07080A] text-[#F8F7F4]"
    : "bg-[#F8F7F4] text-[#0B192C]";
  const inputClasses = isDark
    ? "w-full border-0 border-b border-white/25 bg-transparent px-0 py-3 text-sm text-[#F8F7F4] placeholder:text-[#D8DCE3]/35 focus:border-[#C5A059] focus:outline-none transition-colors"
    : "w-full border-0 border-b border-[#0B192C]/25 bg-transparent px-0 py-3 text-sm text-[#0B192C] placeholder:text-[#0B192C]/40 focus:border-[#0B192C] focus:outline-none transition-colors";

  const activeTrackLabel =
    INQUIRY_TRACKS.find((t) => t.id === selectedTrack)?.label ??
    "Real Estate Acquisition";

  return (
    <section
      id="contact"
      className={`relative z-20 ${
        compact
          ? "pt-24 sm:pt-32 pb-14 px-5 sm:px-10 lg:px-14"
          : "pt-24 pb-12 px-5 sm:px-8 lg:px-14 border-t border-white/10"
      } ${sectionBg}`}
    >
      <div
        className={`mx-auto ${
          compact ? "max-w-[1140px] space-y-20" : "max-w-[1360px] space-y-20"
        }`}
      >
        <div
          className={`grid lg:grid-cols-12 lg:items-start ${
            compact ? "gap-12 lg:gap-16" : "gap-14"
          }`}
        >
          <div className="lg:col-span-5 space-y-6">
            <Eyebrow surface={surface}>
              {compact ? "Downtown Miami" : "Confidential Intake · Downtown Miami"}
            </Eyebrow>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-normal leading-[1.06]">
              {compact
                ? "Start a conversation."
                : "Begin a confidential conversation."}
            </h2>
            <p
              className={`text-base leading-relaxed ${
                isDark ? "text-[#D8DCE3]/75" : "text-[#121619]/80"
              }`}
            >
              {compact
                ? "Direct principal review for real estate acquisitions, structured settlements, and special situations."
                : `Connect directly with ${FIRM_META.name} in the Downtown Miami / Biscayne Bay corridor for direct property acquisitions, court-approved structured settlement quotes, or special situation buyouts.`}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={FIRM_META.phoneHref}
                className="focus-ring inline-flex items-center gap-2 border-b border-[#C5A059]/75 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFBE78] hover:text-[#F8F7F4] transition-colors tabular-nums"
              >
                {compact
                  ? `Call · ${FIRM_META.phoneDisplay}`
                  : `Tap to Call · ${FIRM_META.phoneDisplay}`}
              </a>
              {compact && (
                <a
                  href={`mailto:${FIRM_META.advisorEmail}`}
                  className="focus-ring text-xs tracking-[0.04em] text-[#D8DCE3]/70 hover:text-[#DFBE78] transition-colors"
                >
                  {FIRM_META.advisorEmail}
                </a>
              )}
            </div>

            {compact ? (
              <p className="pt-2 text-xs leading-relaxed text-[#D8DCE3]/50 max-w-sm">
                Structured settlement transfers require court approval under
                state SSPAs &amp; IRC §5891. Estimator outputs are illustrative
                only and not a binding offer.
              </p>
            ) : (
              <ComplianceNote
                unboxed
                surface={surface}
                includeIllustrative={includeIllustrative}
              />
            )}
          </div>

          <div className="lg:col-span-7 bg-transparent">
            {submitted ? (
              <div
                className="space-y-6 py-4 border-t border-[#C5A059]/45 pt-8"
                role="status"
                aria-live="polite"
              >
                <Eyebrow surface={surface}>Inquiry Logged · {activeTrackLabel}</Eyebrow>
                <h3 className="font-serif-display text-3xl sm:text-4xl font-normal">
                  Thank you, {name.trim()}.
                </h3>
                <p
                  className={`text-base leading-relaxed ${
                    isDark ? "text-[#D8DCE3]/80" : "text-[#121619]/80"
                  }`}
                >
                  Your inquiry details for <strong>{activeTrackLabel}</strong> were
                  validated. Our Miami principal desk follows up directly by phone or
                  email.
                </p>
                <p className="text-sm tabular-nums text-[#C5A059]">
                  Contact: {email} · {phone}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage("");
                  }}
                  className="focus-ring inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFBE78] hover:text-[#F8F7F4] cursor-pointer"
                >
                  Send Another Inquiry →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A059] mb-3">
                    Select Mandate
                  </span>
                  <div className="flex flex-wrap gap-6 border-b border-white/15 pb-3">
                    {INQUIRY_TRACKS.map((track) => {
                      const active = selectedTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedTrack(track.id)}
                          className={`focus-ring pb-1 text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors cursor-pointer bg-transparent ${
                            active
                              ? "border-[#C5A059] text-[#DFBE78]"
                              : isDark
                                ? "border-transparent text-[#D8DCE3]/60 hover:text-[#F8F7F4]"
                                : "border-transparent text-[#0B192C]/60 hover:text-[#0B192C]"
                          }`}
                        >
                          {track.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8DCE3]/75 mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Mercer"
                      aria-invalid={Boolean(errors.name)}
                      className={inputClasses}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-[#E57373]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8DCE3]/75 mb-1"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(305) 555-0148"
                      aria-invalid={Boolean(errors.phone)}
                      className={inputClasses}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-[#E57373]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8DCE3]/75 mb-1"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={inputClasses}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#E57373]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8DCE3]/75 mb-1"
                  >
                    Inquiry Details *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={compact ? 2 : 3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      compact
                        ? "Property details or structured settlement schedule..."
                        : "Share property location / valuation or structured settlement schedule..."
                    }
                    aria-invalid={Boolean(errors.message)}
                    className={inputClasses}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-[#E57373]" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <button
                    type="submit"
                    className="focus-ring inline-flex items-center justify-center gap-2 border border-[#C5A059] bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F8F7F4] hover:bg-[#C5A059] hover:text-[#07080A] transition-colors cursor-pointer"
                  >
                    Request a Confidential Quote →
                  </button>
                  <span className="text-xs opacity-65">
                    Direct review · Zero obligation
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Unboxed Institutional Footer */}
        <footer
          className={`pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isDark ? "border-white/10" : "border-[#0B192C]/12"
          }`}
        >
          <div className="flex items-center gap-4">
            <BrandLogo inverted={!isDark} className="h-6 sm:h-7 w-auto" />
          </div>
          {compact ? (
            <p className="text-xs text-[#D8DCE3]/55 sm:text-right">
              {FIRM_META.name} · Downtown Miami · State SSPA &amp; IRC §5891
              Compliant
            </p>
          ) : (
            <div
              className={`text-xs space-y-1 sm:text-right ${
                isDark ? "text-[#D8DCE3]/60" : "text-[#121619]/65"
              }`}
            >
              <p>
                {FIRM_META.name} · {FIRM_META.headquarters} ·{" "}
                {FIRM_META.advisorEmail}
              </p>
              <p>
                Structured settlement transfers subject to qualified court
                approval (State SSPAs &amp; IRC §5891).
              </p>
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}
