"use client";

import { useMounted } from "../../hooks";
import { type ThemeApi, useTheme } from "../../hooks";
import { cn } from "../../utils";
import { Button } from "../Button";

export interface ToggleThemeProps {
  className?: string;
  /** Also show the mode name next to the icon. */
  showLabel?: boolean;
  /** A store from `createThemeStore()`; defaults to the shared `useTheme`. */
  useStore?: () => ThemeApi;
  labels?: { dark: string; light: string; toDark: string; toLight: string };
}

const DEFAULT_LABELS = {
  dark: "Dark",
  light: "Light",
  toDark: "Switch to dark mode",
  toLight: "Switch to light mode",
};

/**
 * Light/dark switch. Renders a disabled placeholder until mounted, so server
 * and first client render agree (no hydration mismatch, no icon flash).
 *
 * @example
 * ```tsx
 * <ThemeToggle />
 * <ThemeToggle showLabel useStore={useAppTheme} />
 * ```
 */
export function ToggleTheme({
  className,
  labels = DEFAULT_LABELS,
  showLabel = false,
  useStore = useTheme,
}: ToggleThemeProps) {
  const { theme, toggleTheme } = useStore();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";

  return (
    <Button
      aria-label={isDark ? labels.toLight : labels.toDark}
      className={cn("rc-theme-toggle", className)}
      disabled={!mounted}
      onClick={toggleTheme}
      size="sm"
      variant="plain"
    >
      <span aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
      {showLabel && <span>{isDark ? labels.light : labels.dark}</span>}
    </Button>
  );
}