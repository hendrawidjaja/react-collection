"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

export interface ThemeApi {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

interface ThemeStoreOptions {
  /** localStorage key (default `"theme"`). */
  storageKey?: string;
  /** Attribute set on `<html>` (default `"data-theme"`). */
  attribute?: string;
}

/**
 * Create a light/dark theme store, persisted in localStorage and falling back
 * to the OS preference. It sets `data-theme` and `color-scheme` on `<html>`.
 * No zustand needed: it is a tiny external store read with
 * `useSyncExternalStore`, so every component sees the same value.
 *
 * @example
 * ```tsx
 * // theme.ts
 * export const useAppTheme = createThemeStore({ storageKey: "my-app-theme" });
 *
 * // anywhere
 * const { theme, toggleTheme } = useAppTheme();
 * ```
 */
export function createThemeStore({
  storageKey = "theme",
  attribute = "data-theme",
}: ThemeStoreOptions = {}): () => ThemeApi {
  const listeners = new Set<() => void>();
  let current: Theme | null = null;

  const read = (): Theme => {
    if (current) return current;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored === "light" || stored === "dark") return (current = stored);
    } catch {
      // Storage blocked (private mode): fall through to the OS preference.
    }
    current = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return current;
  };

  const apply = (theme: Theme) => {
    document.documentElement.setAttribute(attribute, theme);
    document.documentElement.style.colorScheme = theme;
  };

  const setTheme = (theme: Theme) => {
    current = theme;
    apply(theme);
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // Not persisted, but still applied for this page.
    }
    for (const listener of listeners) listener();
  };

  const toggleTheme = () => setTheme(read() === "dark" ? "light" : "dark");

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  if (typeof document !== "undefined") apply(read());

  return function useThemeStore(): ThemeApi {
    const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
    return { setTheme, theme, toggleTheme };
  };
}

/** The default theme store (`localStorage["theme"]`, `<html data-theme>`). */
export const useTheme = createThemeStore();

/**
 * Inline script for `<head>` that applies the stored theme before first paint,
 * preventing a light flash on dark-mode reloads.
 *
 * @example Next.js app/layout.tsx
 * ```tsx
 * <head><script dangerouslySetInnerHTML={{ __html: themeInitScript() }} /></head>
 * ```
 */
export function themeInitScript(storageKey = "theme", attribute = "data-theme"): string {
  return `(function(){try{var t=localStorage.getItem(${JSON.stringify(storageKey)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute(${JSON.stringify(attribute)},t);document.documentElement.style.colorScheme=t}catch(e){}})()`;
}
