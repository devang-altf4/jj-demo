export type AccessibilityColorMode =
  | "default"
  | "high-contrast"
  | "negative-contrast"
  | "light-bg";

export interface AccessibilityState {
  textScale: number;
  grayscale: boolean;
  colorMode: AccessibilityColorMode;
  linksUnderline: boolean;
  readableFont: boolean;
  pauseAnimations: boolean;
  focusHighlight: boolean;
}

export const TEXT_SCALE_STEPS = [85, 92, 100, 110, 120, 130, 140] as const;

export const DEFAULT_ACCESSIBILITY_STATE: AccessibilityState = {
  textScale: 100,
  grayscale: false,
  colorMode: "default",
  linksUnderline: false,
  readableFont: false,
  pauseAnimations: false,
  focusHighlight: false,
};

const STORAGE_KEY = "jj_a11y_prefs_v1";
export const A11Y_CHANGE_EVENT = "jj:a11y-change";

export function isValidTextScale(val: unknown): val is number {
  return (
    typeof val === "number" &&
    (TEXT_SCALE_STEPS as readonly number[]).includes(val)
  );
}

export function loadAccessibilityState(): AccessibilityState {
  if (typeof window === "undefined") return DEFAULT_ACCESSIBILITY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ACCESSIBILITY_STATE;
    const parsed = JSON.parse(raw) as Partial<AccessibilityState>;
    const colorMode: AccessibilityColorMode =
      parsed.colorMode === "high-contrast" ||
      parsed.colorMode === "negative-contrast" ||
      parsed.colorMode === "light-bg"
        ? parsed.colorMode
        : "default";

    return {
      textScale: isValidTextScale(parsed.textScale) ? parsed.textScale : 100,
      grayscale: Boolean(parsed.grayscale),
      colorMode,
      linksUnderline: Boolean(parsed.linksUnderline),
      readableFont: Boolean(parsed.readableFont),
      pauseAnimations: Boolean(parsed.pauseAnimations),
      focusHighlight: Boolean(parsed.focusHighlight),
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_STATE;
  }
}

export function saveAccessibilityState(state: AccessibilityState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function applyAccessibilityStateToDom(state: AccessibilityState): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;

  if (state.textScale !== 100) {
    html.style.fontSize = `${state.textScale}%`;
    html.setAttribute("data-a11y-text-scale", String(state.textScale));
  } else {
    html.style.removeProperty("font-size");
    html.removeAttribute("data-a11y-text-scale");
  }

  if (state.colorMode !== "default") {
    html.setAttribute("data-a11y-mode", state.colorMode);
  } else {
    html.removeAttribute("data-a11y-mode");
  }

  toggleHtmlAttr(html, "data-a11y-grayscale", state.grayscale);
  toggleHtmlAttr(html, "data-a11y-underline", state.linksUnderline);
  toggleHtmlAttr(html, "data-a11y-readable-font", state.readableFont);
  toggleHtmlAttr(html, "data-a11y-reduce-motion", state.pauseAnimations);
  toggleHtmlAttr(html, "data-a11y-focus-highlight", state.focusHighlight);

  window.dispatchEvent(new CustomEvent(A11Y_CHANGE_EVENT, { detail: state }));
}

function toggleHtmlAttr(el: HTMLElement, attr: string, enabled: boolean): void {
  if (enabled) {
    el.setAttribute(attr, "true");
  } else {
    el.removeAttribute(attr);
  }
}

export function countActiveAccessibilityFeatures(
  state: AccessibilityState
): number {
  let count = 0;
  if (state.textScale !== 100) count += 1;
  if (state.grayscale) count += 1;
  if (state.colorMode !== "default") count += 1;
  if (state.linksUnderline) count += 1;
  if (state.readableFont) count += 1;
  if (state.pauseAnimations) count += 1;
  if (state.focusHighlight) count += 1;
  return count;
}
