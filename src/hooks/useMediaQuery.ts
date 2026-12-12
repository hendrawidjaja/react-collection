"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a CSS media query matches, kept up to date. Returns `null` on the
 * server and during hydration, when the answer is not known yet. Prefer a CSS
 * media query for pure styling.
 *
 * @example
 * ```tsx
 * const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
 * ```
 */
export function useMediaQuery(query: string): boolean | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore<boolean | null>(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null,
  );
}

/**
 * Whether the viewport is at most `maxWidth` pixels wide (default 768).
 * `null` until known on the client.
 *
 * @example Skip rendering on small screens
 * ```tsx
 * const isMobile = useIsMobile();
 * return isMobile === false ? <Sidebar /> : null;
 * ```
 */
export function useIsMobile(maxWidth = 768): boolean | null {
  return useMediaQuery(`(max-width: ${maxWidth}px)`);
}
