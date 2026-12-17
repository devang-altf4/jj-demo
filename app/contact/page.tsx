import type { Metadata } from "next";
import { InstitutionalPageShell } from "@/components/institutional/InstitutionalPageShell";
import { ContactInquiryForm } from "@/components/institutional/ContactInquiryForm";
import { FOUNDER } from "@/content/institutional";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Contact J&J Equity Group directly via email regarding Google Ads antitrust claims, Power 5 athlete NIL claims, or Texas $0 down first-time home buyer approvals.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <InstitutionalPageShell
      eyebrow="Contact"
      title="Get in Touch."
      lead="Reach out directly via email or phone—servicing businesses and college athletes from any state or country, and first-time home buyers in Texas."
      backgroundImage="/images/pages/contact-bg.png"
      backgroundAlt="Sunlit minimalist travertine corporate tower lobby atrium"
      heroAlign="center-left"
    >
      <section className="grid gap-10 lg:grid-cols-12 items-start">
        <div data-reveal="" className="lg:col-span-7">
          <ContactInquiryForm />
        </div>

        <div data-reveal-stagger="" className="lg:col-span-5 space-y-6">
          {/* Founder Direct Email & Cellphone Card */}
          <div className="border border-[#0B1628]/18 bg-white/88 backdrop-blur-md p-7 space-y-5 shadow-[0_22px_54px_rgba(11,22,40,0.09)]">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#475569]">
                {FOUNDER.role} · Direct Contact
              </p>
              <h2 className="font-serif-display text-3xl font-normal text-[#0B1628]">
                {FOUNDER.name}
              </h2>
            </div>

            <div className="space-y-3 border-t border-[#0B1628]/12 pt-4">
              <a
                href={`mailto:${FOUNDER.email}`}
                className="focus-ring flex items-center justify-between gap-3 rounded-full border border-[#0B1628] bg-[#0B1628] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-transparent hover:text-[#0B1628] transition-colors"
              >
                <span className="truncate">Email · {FOUNDER.email}</span>
                <span aria-hidden="true">↗</span>
              </a>

              <div className="flex items-center justify-between gap-3 rounded-full border border-[#0B1628]/20 bg-[#0B1628]/4 px-5 py-3 text-xs text-[#334155]">
                <span className="uppercase tracking-[0.14em] text-[#64748B] font-semibold">
                  Direct Cellphone
                </span>
                <span className="font-medium text-[#0B1628]">
                  Pending Client Number
                </span>
              </div>

              {FOUNDER.linkedin && (
                <a
                  href={FOUNDER.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring flex items-center justify-between gap-3 rounded-full border border-[#0B1628]/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1628] hover:border-[#0B1628] hover:bg-[#0B1628] hover:text-white transition-colors"
                >
                  <span>LinkedIn Profile</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>

          {/* Service Coverage Card */}
          <div className="border border-[#0B1628]/12 bg-white/84 backdrop-blur-md p-6 sm:p-7 space-y-2.5 shadow-[0_18px_46px_rgba(11,22,40,0.08)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Service Coverage
            </p>
            <h3 className="font-serif-display text-2xl font-normal text-[#0B1628]">
              Any State, Any Country
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              We purchase Google Ads antitrust claims and Power 5 college
              athlete NIL claims from clients worldwide, and assist first-time
              home buyers across the state of Texas with $0 down approval.
            </p>
          </div>
        </div>
      </section>
    </InstitutionalPageShell>
  );
}
