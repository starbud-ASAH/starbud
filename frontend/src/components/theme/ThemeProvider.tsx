"use client";

import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const STORAGE_KEY = "sb_theme_v2";
const LEGACY_STORAGE_KEY = "sb_theme";
const listeners = new Set<() => void>();
let currentTheme: Theme | null = null;
let storageBound = false;

function readStoredTheme(): Theme {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getSnapshot(): Theme {
  if (typeof window === "undefined") return "dark";
  if (currentTheme === null) currentTheme = readStoredTheme();
  return currentTheme;
}

function getServerSnapshot(): Theme {
  return "dark";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

function notify() {
  for (const listener of listeners) listener();
}

function bindStorage() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    const next = readStoredTheme();
    if (next === getSnapshot()) return;
    currentTheme = next;
    applyTheme(next);
    notify();
  });
}

function subscribe(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  listeners.add(listener);
  bindStorage();
  return () => {
    listeners.delete(listener);
  };
}

function toggleTheme() {
  if (typeof window === "undefined") return;
  const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
  currentTheme = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* preferensi tetap berlaku selama sesi ini */
  }
  applyTheme(next);
  notify();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    bindStorage();
    applyTheme(getSnapshot());
  }, []);

  return children;
}

export function useTheme(): ThemeContextValue {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => ({ theme, toggleTheme }), [theme]);
}
