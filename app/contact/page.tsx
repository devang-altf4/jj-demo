import type { Metadata } from "next";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { ContactInquiryForm } from "@/components/institutional/ContactInquiryForm";
import { OFFICE_LOCATIONS_PLACEHOLDER } from "@/content/institutional";

export const metadata: Metadata = {
  title: "Contact | J&J Equity Group",
  description: "Get in touch with J&J Equity Group.",
};

export default function ContactPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Contact"
      title="Get in Touch."
      lead="Reach out directly to start a confidential conversation with our team."
      backgroundImage="/images/pages/contact-bg.png"
      backgroundAlt="Quiet architectural bronze and limestone lobby entrance at night"
    >
      <section className="grid gap-10 lg:grid-cols-12 items-start">
        <div data-reveal="" className="lg:col-span-7">
          <ContactInquiryForm />
        </div>

        <div data-reveal-stagger="" className="lg:col-span-5 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
              Locations &amp; Offices
            </p>
            <p className="text-xs text-white/60">
              Office addresses and direct phone lines will be updated upon
              client confirmation.
            </p>
          </div>

          {OFFICE_LOCATIONS_PLACEHOLDER.map((office) => (
            <div
              key={office.label}
              className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-6 sm:p-7 space-y-2 transition-all duration-300 hover:-translate-y-1 hover:border-white/35 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                {office.label}
              </p>
              <h2 className="font-serif-display text-2xl font-normal text-white">
                {office.city}
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                {office.address}
              </p>
              <p className="text-xs text-white/60 pt-1 tabular-nums">
                Tel: {office.phone}
              </p>
            </div>
          ))}

          <div className="border border-white/15 bg-[#060A14]/68 backdrop-blur-md p-6 space-y-1 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
              General Inquiries
            </p>
            <p className="text-sm text-white/90">
              advisory@jandjequitygroup.com
            </p>
          </div>
        </div>
      </section>
    </InstitutionalPageShell>
  );
}
