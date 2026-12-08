"use client";

import { useState, type FormEvent } from "react";

const CATEGORIES = [
  "General Inquiry",
  "Real Estate",
  "Structured Settlements",
  "Portfolio / Partnerships",
  "Careers",
] as const;

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactInquiryForm() {
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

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
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-white/20 bg-[#060A14]/75 backdrop-blur-md p-8 sm:p-10 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
          Message Received · {category}
        </p>
        <h2 className="font-serif-display text-3xl text-white">
          Thank you, {name.trim()}.
        </h2>
        <p className="text-sm text-white/70 leading-relaxed max-w-lg">
          Your inquiry has been logged. A member of the J&amp;J Equity Group
          team will follow up directly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage("");
          }}
          className="focus-ring inline-flex items-center gap-2 border-b border-white pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:text-white/75 cursor-pointer"
        >
          Send Another Message →
        </button>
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
          Inquiry Topic
        </span>
        <div className="flex flex-wrap gap-3">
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
                    : "border-white/20 bg-transparent text-white/70 hover:border-white/55 hover:text-white"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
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
          Email Address *
        </label>
        <input
          id="jj-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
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
          Message *
        </label>
        <textarea
          id="jj-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our team assist you?"
          className={inputClasses}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-400" role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          className="focus-ring rounded-full border border-white bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#05080F] hover:bg-transparent hover:text-white transition-colors cursor-pointer"
        >
          Send Message →
        </button>
      </div>
    </form>
  );
}
