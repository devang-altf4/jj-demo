"use client";

import { useSyncExternalStore } from "react";
import { A11Y_CHANGE_EVENT } from "@/lib/accessibility";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", callback);
  window.addEventListener(A11Y_CHANGE_EVENT, callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener(A11Y_CHANGE_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia(QUERY).matches ||
    document.documentElement.getAttribute("data-a11y-reduce-motion") === "true"
  );
}

function getServerSnapshot(): boolean {
  return false;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
