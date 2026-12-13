"use client";

import { useState, type FormEvent } from "react";
import { ALL_TEAM_CONTACTS, FOUNDER } from "@/content/institutional";

const CATEGORIES = [
  "Sell Google Ads Antitrust Claim",
  "Sell Athlete NIL Claim (Power 5)",
  "Texas $0 Down Home Buyer",
  "General Inquiry",
] as const;

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactInquiryForm() {
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [recipientEmail, setRecipientEmail] = useState<string>(FOUNDER.email);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const selectedRecipient =
    ALL_TEAM_CONTACTS.find((m) => m.email === recipientEmail) ?? FOUNDER;

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `[J&J Equity Group] ${category} — ${name.trim()}`
    );
    const bodyLines = [
      `Topic: ${category}`,
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      "",
      message.trim(),
    ]
      .filter((line) => line !== null)
      .join("\n");
    return `mailto:${selectedRecipient.email}?subject=${subject}&body=${encodeURIComponent(bodyLines)}`;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: FormErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = "Please enter your name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 6) {
      next.message = "Please enter a brief message.";
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setSubmitted(true);
    window.location.href = buildMailtoHref();
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-white/20 bg-[#060A14]/75 backdrop-blur-md p-8 sm:p-10 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
          Email Draft Ready · {category}
        </p>
        <h2 className="font-serif-display text-3xl text-white">
          Thank you, {name.trim()}.
        </h2>
        <p className="text-sm text-white/75 leading-relaxed max-w-lg">
          Your email draft is addressed directly to{" "}
          <strong className="text-white">{selectedRecipient.name}</strong> (
          {selectedRecipient.email}). If your email app did not open
          automatically, use the button below.
        </p>
        <div className="flex flex-wrap items-center gap-5 pt-2">
          <a
            href={buildMailtoHref()}
            className="focus-ring inline-flex items-center justify-center rounded-full border border-white bg-white px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors"
          >
            Open Email Draft ↗
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
            }}
            className="focus-ring inline-flex items-center gap-2 border-b border-white pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:text-white/75 cursor-pointer"
          >
            Edit Message →
          </button>
        </div>
      </div>
    );
  }

  const inputClasses =
    "w-full border-0 border-b border-white/25 bg-transparent px-0 py-3 text-sm text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 border border-white/15 bg-[#060A14]/70 backdrop-blur-md p-7 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
    >
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55 mb-3">
          How Can We Help?
        </span>
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`focus-ring rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-white bg-white text-[#05080F]"
                    : "border-white/20 bg-transparent text-white/75 hover:border-white/55 hover:text-white"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="jj-recipient"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65 mb-2"
        >
          Direct Recipient
        </label>
        <select
          id="jj-recipient"
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
          className="w-full border border-white/20 bg-[#080D18] px-4 py-3 text-sm text-white focus:border-white focus:outline-none transition-colors cursor-pointer"
        >
          {ALL_TEAM_CONTACTS.map((member) => (
            <option
              key={member.email}
              value={member.email}
              className="bg-[#080D18] text-white"
            >
              {member.name} — {member.role} ({member.email})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label
            htmlFor="jj-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65 mb-1"
          >
            Full Name *
          </label>
          <input
            id="jj-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClasses}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-400" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="jj-phone"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65 mb-1"
          >
            Phone Number
          </label>
          <input
            id="jj-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional phone number"
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="jj-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65 mb-1"
        >
          Your Email Address *
        </label>
        <input
          id="jj-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          className={inputClasses}
        />
        {errors.email && (
          <p className="mt-1.5 text-xs text-red-400" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="jj-message"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65 mb-1"
        >
          Details *
        </label>
        <textarea
          id="jj-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your Google Ads antitrust claim, Power 5 school & seasons, or Texas home purchase."
          className={inputClasses}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-400" role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          className="focus-ring rounded-full border border-white bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors cursor-pointer"
        >
          Email {selectedRecipient.name.split(" ")[0]} →
        </button>
        <span className="text-xs text-white/55">
          Direct to {selectedRecipient.email}
        </span>
      </div>
    </form>
  );
}
