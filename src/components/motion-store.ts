"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
let choice: boolean | null = null;

const isEnabled = () => choice ?? !window.matchMedia(query).matches;

function subscribe(listener: () => void) {
  const media = window.matchMedia(query);
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

/** Follows the system setting until the visitor uses the pause button. */
export const useMotion = () => useSyncExternalStore(subscribe, isEnabled, () => true);

export function toggleMotion() {
  choice = !isEnabled();
  listeners.forEach((listener) => listener());
}
