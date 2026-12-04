"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark" | "system";

import { THEME_KEY as KEY } from "./theme-script";

function applyTheme(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {}
  applyTheme(theme);
  listeners.forEach((l) => {
    l();
  });
}

const listeners = new Set<() => void>();

// Re-render on our own changes and whenever the <html> class flips (OS change, other tab).
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => {
    listeners.delete(onChange);
    observer.disconnect();
  };
}

const savedTheme = (): Theme => {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
};

/** The user's choice: "light", "dark" or "system" (the default). */
export const useTheme = () =>
  useSyncExternalStore(subscribe, savedTheme, (): Theme => "system");

/** What's on screen right now. Renders "light" on the server, then corrects after hydration. */
export const useResolvedTheme = () =>
  useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => "light" as const,
  );
