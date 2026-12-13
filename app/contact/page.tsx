import type { Metadata } from "next";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { ContactInquiryForm } from "@/components/institutional/ContactInquiryForm";
import { FOUNDER, SENIOR_PARTNERS } from "@/content/institutional";

export const metadata: Metadata = {
  title: "Contact | J&J Equity Group",
  description:
    "Contact James Jones IV or any Senior Partner at J&J Equity Group via direct email or phone regarding Google Ads antitrust claims, Power 5 athlete NIL settlements, or Texas $0 down home approvals.",
};

export default function ContactPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Contact"
      title="Get in Touch."
      lead="Reach out directly to Founder James Jones IV or any Senior Partner via email or phone—servicing businesses and college athletes from any state or country, and first-time home buyers in Texas."
      backgroundImage="/images/pages/contact-bg.png"
      backgroundAlt="Architectural bronze and limestone lobby entrance"
    >
      <section className="grid gap-10 lg:grid-cols-12 items-start">
        <div data-reveal="" className="lg:col-span-7">
          <ContactInquiryForm />
        </div>

        <div data-reveal-stagger="" className="lg:col-span-5 space-y-6">
          {/* Founder Direct Email & Cellphone Card */}
          <div className="border border-white/25 bg-[#060A14]/76 backdrop-blur-md p-7 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                {FOUNDER.role} · Direct Contact
              </p>
              <h2 className="font-serif-display text-3xl font-normal text-white">
                {FOUNDER.name}
              </h2>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-4">
              <a
                href={`mailto:${FOUNDER.email}`}
                className="focus-ring flex items-center justify-between gap-3 rounded-full border border-white bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors"
              >
                <span className="truncate">Email · {FOUNDER.email}</span>
                <span aria-hidden="true">↗</span>
              </a>

              <div className="flex items-center justify-between gap-3 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-xs text-white/80">
                <span className="uppercase tracking-[0.14em] text-white/60">
                  Direct Cellphone
                </span>
                <span className="font-medium text-white/90">
                  Pending Client Number
                </span>
              </div>

              {FOUNDER.linkedin && (
                <a
                  href={FOUNDER.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring flex items-center justify-between gap-3 rounded-full border border-white/25 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white/80 hover:border-white hover:text-white transition-colors"
                >
                  <span>LinkedIn Profile</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>

          {/* Service Coverage Card */}
          <div className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-6 sm:p-7 space-y-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
              Service Coverage
            </p>
            <h3 className="font-serif-display text-2xl font-normal text-white">
              Any State, Any Country
            </h3>
            <p className="text-sm text-white/75 leading-relaxed">
              We purchase Google Ads antitrust claims and Power 5 college
              athlete NIL claims from clients worldwide, and assist first-time
              home buyers across the state of Texas with $0 down approval.
            </p>
          </div>
        </div>
      </section>

      {/* Full Senior Partner Direct Email Directory */}
      <section className="space-y-8">
        <div
          data-reveal-line=""
          className="h-[1px] w-full bg-gradient-to-r from-white/35 via-white/15 to-transparent"
        />
        <div data-reveal="" className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
            Direct Partner Emails
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-normal text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
            Reach Any Senior Partner Directly
          </h2>
        </div>

        <div
          data-reveal-stagger=""
          className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SENIOR_PARTNERS.map((partner) => (
            <a
              key={partner.email}
              href={`mailto:${partner.email}`}
              className="focus-ring group border border-white/15 bg-[#060A14]/68 backdrop-blur-md px-5 py-4 flex items-center justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-[#080E1C]/80 shadow-[0_14px_34px_rgba(0,0,0,0.38)]"
            >
              <div className="min-w-0">
                <p className="font-serif-display text-xl text-white truncate">
                  {partner.name}
                </p>
                <p className="text-xs text-white/65 truncate group-hover:text-white/90 transition-colors">
                  {partner.email}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="shrink-0 text-xs text-white/45 group-hover:text-white transition-colors"
              >
                ↗
              </span>
            </a>
          ))}
        </div>
      </section>
    </InstitutionalPageShell>
  );
}
