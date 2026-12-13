"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_ACCESSIBILITY_STATE,
  TEXT_SCALE_STEPS,
  applyAccessibilityStateToDom,
  countActiveAccessibilityFeatures,
  loadAccessibilityState,
  saveAccessibilityState,
  type AccessibilityColorMode,
  type AccessibilityState,
} from "@/lib/accessibility";

const SITE_VERSION =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

/**
 * Custom J&J Universal Access Emblem:
 * Architectural concentric ring with cardinal alignment ticks and a clean geometric
 * human figure — immediately recognizable as Universal Accessibility while distinct
 * from generic third-party widget icons.
 */
function UniversalAccessEmblem({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Architectural outer halo */}
      <circle
        cx="16"
        cy="16"
        r="13.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.92"
      />
      {/* Subtle cardinal compass ticks echoing the rooftop geometry */}
      <line x1="16" y1="1.2" x2="16" y2="3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="28.6" x2="16" y2="30.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="1.2" y1="16" x2="3.4" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28.6" y1="16" x2="30.8" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Head */}
      <circle cx="16" cy="9.2" r="2.1" fill="currentColor" />
      {/* Balanced outstretched arms */}
      <path
        d="M8.8 13.6C11.2 14.3 13.6 14.6 16 14.6C18.4 14.6 20.8 14.3 23.2 13.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Torso & open stance */}
      <path
        d="M16 14.6V19.1M16 19.1L12.4 25.2M16 19.1L19.6 25.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AccessibilityWidget() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<AccessibilityState>(
    DEFAULT_ACCESSIBILITY_STATE
  );
  const [announcement, setAnnouncement] = useState("");

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const updateState = useCallback(
    (
      updater: (prev: AccessibilityState) => AccessibilityState,
      message: string
    ) => {
      setState((prev) => {
        const next = updater(prev);
        saveAccessibilityState(next);
        applyAccessibilityStateToDom(next);
        return next;
      });
      setAnnouncement(message);
    },
    []
  );

  // Hydrate saved accessibility preferences on mount
  useEffect(() => {
    if (SITE_VERSION === "concept2") return;
    const saved = loadAccessibilityState();
    applyAccessibilityStateToDom(saved);
    const id = requestAnimationFrame(() => {
      setState(saved);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Keyboard shortcuts: Alt+A toggles drawer; Escape closes drawer and returns focus
  useEffect(() => {
    if (SITE_VERSION === "concept2") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "a" || e.key === "A")) {
        e.preventDefault();
        setOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Focus panel header close button when opened; close on outside click
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  if (SITE_VERSION === "concept2") return null;

  const currentScaleIdx = (TEXT_SCALE_STEPS as readonly number[]).indexOf(
    state.textScale
  );
  const canIncrease =
    currentScaleIdx < TEXT_SCALE_STEPS.length - 1 && currentScaleIdx !== -1;
  const canDecrease = currentScaleIdx > 0;
  const activeCount = countActiveAccessibilityFeatures(state);

  const handleIncreaseText = () => {
    if (!canIncrease) return;
    const nextScale = TEXT_SCALE_STEPS[currentScaleIdx + 1];
    updateState(
      (prev) => ({ ...prev, textScale: nextScale }),
      `Text size increased to ${nextScale} percent`
    );
  };

  const handleDecreaseText = () => {
    if (!canDecrease) return;
    const nextScale = TEXT_SCALE_STEPS[currentScaleIdx - 1];
    updateState(
      (prev) => ({ ...prev, textScale: nextScale }),
      `Text size decreased to ${nextScale} percent`
    );
  };

  const toggleColorMode = (mode: Exclude<AccessibilityColorMode, "default">, label: string) => {
    updateState(
      (prev) => ({
        ...prev,
        colorMode: prev.colorMode === mode ? "default" : mode,
      }),
      state.colorMode === mode ? `${label} disabled` : `${label} enabled`
    );
  };

  const toggleFlag = (
    key: "grayscale" | "linksUnderline" | "readableFont" | "pauseAnimations" | "focusHighlight",
    label: string
  ) => {
    updateState(
      (prev) => ({ ...prev, [key]: !prev[key] }),
      state[key] ? `${label} disabled` : `${label} enabled`
    );
  };

  const handleReset = () => {
    updateState(
      () => DEFAULT_ACCESSIBILITY_STATE,
      "All accessibility settings reset to default"
    );
  };

  return (
    <>
      {/* WCAG 2.4.1 Skip to Main Content Link (first Tab stop on every page) */}
      <a
        href="#main-content"
        data-a11y-widget="true"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#0B1628] focus:px-5 focus:py-3 focus:text-[13px] focus:font-semibold focus:tracking-[0.12em] focus:uppercase focus:text-white focus:shadow-xl focus:outline-2 focus:outline-offset-2 focus:outline-[#FFD400]"
      >
        Skip to main content
      </a>

      {/* Zero-Bug GPU Grayscale Overlay — NEVER sets filter on html/body so position:fixed never breaks */}
      {state.grayscale && (
        <div
          aria-hidden="true"
          data-a11y-grayscale-overlay="true"
          className="pointer-events-none fixed inset-0 z-[85]"
          style={{
            backdropFilter: "grayscale(100%)",
            WebkitBackdropFilter: "grayscale(100%)",
          }}
        />
      )}

      {/* Docked Floating Accessibility Trigger & Slide-Out Panel (immune to page filters & font-size scaling) */}
      <div
        data-a11y-widget="true"
        className="fixed right-0 top-1/2 z-[90] -translate-y-1/2 flex items-start"
        style={{ fontSize: "14px", lineHeight: 1.35 }}
      >
        {/* Docked Institutional Trigger Pill */}
        <button
          ref={triggerRef}
          type="button"
          data-a11y-trigger="true"
          aria-expanded={open}
          aria-controls="jj-a11y-panel"
          aria-label={
            activeCount > 0
              ? `Accessibility Tools (${activeCount} active)`
              : "Open Accessibility Tools"
          }
          title="Accessibility Tools (Alt+A)"
          onClick={() => setOpen((v) => !v)}
          className="group relative flex h-[48px] w-[48px] items-center justify-center rounded-l-2xl border-y border-l border-white/85 bg-[#0B1628] text-white shadow-[0_10px_30px_rgba(11,22,40,0.34)] transition-all duration-200 hover:w-[54px] hover:bg-[#132544] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] cursor-pointer"
        >
          <UniversalAccessEmblem className="h-[24px] w-[24px] transition-transform duration-200 group-hover:scale-105" />
          {activeCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -left-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#2563EB] px-1 text-[10px] font-bold text-white"
            >
              {activeCount}
            </span>
          )}
        </button>

        {/* Slide-Out Accessibility Tools Panel */}
        {open && (
          <div
            ref={panelRef}
            id="jj-a11y-panel"
            role="dialog"
            aria-label="Accessibility Tools"
            className="w-[288px] max-w-[calc(100vw-56px)] max-h-[90vh] overflow-y-auto rounded-bl-[16px] border-y border-l border-[#0B1628]/18 bg-white text-[#0B1628] shadow-[0_24px_64px_rgba(11,22,40,0.28)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#0B1628]/12 bg-[#F8FAFC] px-[14px] py-[11px]">
              <div className="flex items-center gap-[10px]">
                <UniversalAccessEmblem className="h-[20px] w-[20px] text-[#0B1628]" />
                <div>
                  <h2 className="text-[14px] font-bold tracking-[-0.01em] text-[#0B1628]">
                    Accessibility Tools
                  </h2>
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#475569]">
                    WCAG 2.1 AA Controls
                  </p>
                </div>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setOpen(false);
                  requestAnimationFrame(() => triggerRef.current?.focus());
                }}
                aria-label="Close Accessibility Tools"
                className="flex h-[28px] w-[28px] items-center justify-center rounded-full border border-[#0B1628]/15 text-[16px] font-semibold text-[#334155] hover:bg-[#0B1628] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-colors cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Text Size Stepped Controls */}
            <div className="border-b border-[#0B1628]/10 px-[14px] py-[10px]">
              <div className="flex items-center justify-between mb-[7px]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569]">
                  Text Size
                </span>
                <span
                  data-a11y-scale-readout="true"
                  className="rounded-full bg-[#0B1628]/8 px-[8px] py-[2px] text-[11px] font-bold tabular-nums text-[#0B1628]"
                >
                  {state.textScale}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-[8px]">
                <button
                  type="button"
                  data-a11y-action="increase-text"
                  disabled={!canIncrease}
                  onClick={handleIncreaseText}
                  className="flex items-center justify-center gap-[6px] rounded-[8px] border border-[#0B1628]/18 bg-white px-[10px] py-[7px] text-[12px] font-semibold text-[#0B1628] hover:border-[#0B1628] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-colors cursor-pointer"
                >
                  <span aria-hidden="true" className="font-bold">A+</span>
                  <span>Increase</span>
                </button>
                <button
                  type="button"
                  data-a11y-action="decrease-text"
                  disabled={!canDecrease}
                  onClick={handleDecreaseText}
                  className="flex items-center justify-center gap-[6px] rounded-[8px] border border-[#0B1628]/18 bg-white px-[10px] py-[7px] text-[12px] font-semibold text-[#0B1628] hover:border-[#0B1628] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-colors cursor-pointer"
                >
                  <span aria-hidden="true" className="font-bold">A−</span>
                  <span>Decrease</span>
                </button>
              </div>
            </div>

            {/* Contrast & Visual Adjustments */}
            <div className="divide-y divide-[#0B1628]/8 px-[8px] py-[4px]">
              <A11yToggleButton
                action="grayscale"
                label="Grayscale"
                description="Remove color distractions"
                active={state.grayscale}
                onClick={() => toggleFlag("grayscale", "Grayscale")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <rect x="2.5" y="3.5" width="3" height="13" rx="1" fill="currentColor" opacity="0.3" />
                    <rect x="8.5" y="3.5" width="3" height="13" rx="1" fill="currentColor" opacity="0.65" />
                    <rect x="14.5" y="3.5" width="3" height="13" rx="1" fill="currentColor" />
                  </svg>
                }
              />

              <A11yToggleButton
                action="high-contrast"
                label="High Contrast"
                description="Crisp white text on pure black"
                active={state.colorMode === "high-contrast"}
                onClick={() => toggleColorMode("high-contrast", "High Contrast")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M10 2.5A7.5 7.5 0 0 1 10 17.5V2.5Z" fill="currentColor" />
                  </svg>
                }
              />

              <A11yToggleButton
                action="negative-contrast"
                label="Negative Contrast"
                description="High-visibility yellow on black"
                active={state.colorMode === "negative-contrast"}
                onClick={() =>
                  toggleColorMode("negative-contrast", "Negative Contrast")
                }
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M2.5 10C4.3 6.6 7 5 10 5C13 5 15.7 6.6 17.5 10C15.7 13.4 13 15 10 15C7 15 4.3 13.4 2.5 10Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <circle cx="10" cy="10" r="2.6" fill="currentColor" />
                  </svg>
                }
              />

              <A11yToggleButton
                action="light-bg"
                label="Light Background"
                description="Bright surfaces with dark ink"
                active={state.colorMode === "light-bg"}
                onClick={() => toggleColorMode("light-bg", "Light Background")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <circle cx="10" cy="10" r="3.6" stroke="currentColor" strokeWidth="1.6" />
                    <path
                      d="M10 2.2V4.2M10 15.8V17.8M2.2 10H4.2M15.8 10H17.8M4.5 4.5L5.9 5.9M14.1 14.1L15.5 15.5M15.5 4.5L14.1 5.9M5.9 14.1L4.5 15.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />

              <A11yToggleButton
                action="links-underline"
                label="Links Underline"
                description="Highlight all clickable links"
                active={state.linksUnderline}
                onClick={() => toggleFlag("linksUnderline", "Links Underline")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M7.5 12.5L12.5 7.5M8.5 6.5L10.3 4.7C11.5 3.5 13.5 3.5 14.7 4.7C15.9 5.9 15.9 7.9 14.7 9.1L12.9 10.9M11.5 13.5L9.7 15.3C8.5 16.5 6.5 16.5 5.3 15.3C4.1 14.1 4.1 12.1 5.3 10.9L7.1 9.1"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />

              <A11yToggleButton
                action="readable-font"
                label="Readable Font"
                description="Clean sans-serif & wider spacing"
                active={state.readableFont}
                onClick={() => toggleFlag("readableFont", "Readable Font")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M4.2 15.8L9.1 4.2H10.9L15.8 15.8M6.2 12.2H13.8"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                }
              />

              <A11yToggleButton
                action="pause-animations"
                label="Pause Animations"
                description="Stop motion & jump to menu"
                active={state.pauseAnimations}
                onClick={() =>
                  toggleFlag("pauseAnimations", "Pause Animations")
                }
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
                    <rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
                  </svg>
                }
              />

              <A11yToggleButton
                action="focus-highlight"
                label="Focus Highlight"
                description="Bold keyboard focus outline"
                active={state.focusHighlight}
                onClick={() => toggleFlag("focusHighlight", "Focus Highlight")}
                icon={
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <rect
                      x="3"
                      y="3"
                      width="14"
                      height="14"
                      rx="3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                    <circle cx="10" cy="10" r="2.2" fill="currentColor" />
                  </svg>
                }
              />
            </div>

            {/* Footer: Reset + Accessibility Statement Link */}
            <div className="border-t border-[#0B1628]/12 bg-[#F8FAFC] px-[14px] py-[10px] flex flex-col gap-[8px]">
              <button
                type="button"
                data-a11y-action="reset"
                onClick={handleReset}
                disabled={activeCount === 0}
                className="flex w-full items-center justify-center gap-[6px] rounded-[8px] border border-[#0B1628]/20 bg-white px-[12px] py-[7px] text-[12px] font-semibold text-[#0B1628] hover:border-[#0B1628] hover:bg-[#0B1628] hover:text-white disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-[#0B1628] disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-[14px] w-[14px]" aria-hidden="true">
                  <path
                    d="M4.5 10A5.5 5.5 0 1 1 6.1 13.9M4.5 10V6.5M4.5 10H8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Reset Settings</span>
              </button>

              <Link
                href="/accessibility"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-[6px] px-[4px] py-[3px] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#334155] hover:text-[#0B1628] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>Accessibility Statement</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Screen-reader live region for immediate confirmation of setting changes */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}

interface A11yToggleButtonProps {
  action: string;
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

function A11yToggleButton({
  action,
  label,
  description,
  active,
  onClick,
  icon,
}: A11yToggleButtonProps) {
  return (
    <button
      type="button"
      data-a11y-action={action}
      aria-pressed={active}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-[10px] rounded-[8px] px-[8px] py-[7px] text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer ${
        active
          ? "bg-[#0B1628] text-white"
          : "text-[#0B1628] hover:bg-[#F1F5F9]"
      }`}
    >
      <span className="flex items-center gap-[10px] min-w-0">
        <span
          className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[6px] ${
            active
              ? "bg-white/15 text-white"
              : "bg-[#0B1628]/6 text-[#0B1628]"
          }`}
        >
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block text-[12.5px] font-semibold leading-tight">
            {label}
          </span>
          <span
            className={`block text-[10.5px] leading-tight mt-[2px] ${
              active ? "text-white/75" : "text-[#64748B]"
            }`}
          >
            {description}
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`shrink-0 rounded-full px-[8px] py-[2px] text-[10px] font-bold uppercase tracking-[0.08em] ${
          active
            ? "bg-white text-[#0B1628]"
            : "bg-[#E2E8F0] text-[#475569]"
        }`}
      >
        {active ? "On" : "Off"}
      </span>
    </button>
  );
}
