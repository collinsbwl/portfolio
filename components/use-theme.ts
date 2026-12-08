"use client";

import { useEffect, useSyncExternalStore } from "react";

// The theme lives in localStorage, so it carries across pages and reloads.
// Every component that calls useTheme() reads the same value, and toggling it
// in one place updates them all. Dark is the default.

const KEY = "theme";
const listeners = new Set<() => void>();

// Used when localStorage is blocked (some private windows), so the toggle
// still works for the current visit.
let fallback = true;

function read(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === null ? fallback : saved !== "light";
  } catch {
    return fallback;
  }
}

function write(dark: boolean) {
  fallback = dark;
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch {
    // Storage unavailable: the fallback above still holds the choice.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  // Keeps other open tabs in step.
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useTheme() {
  // The server always renders dark; the browser then switches to the saved
  // theme if it differs.
  const dark = useSyncExternalStore(subscribe, read, () => true);

  useEffect(() => {
    const background = dark ? "#18181b" : "#f3f2ed";
    const foreground = dark ? "#e4e4e7" : "#27272a";
    const root = document.documentElement;

    root.style.setProperty("--background", background);
    root.style.setProperty("--foreground", foreground);
  }, [dark]);

  return [dark, write] as const;
}
