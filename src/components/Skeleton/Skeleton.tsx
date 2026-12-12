import type { CSSProperties } from "react";
import { cn } from "../../utils";

export interface SkeletonProps {
  className?: string;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  /** Border radius; `"circle"` for avatars. */
  radius?: CSSProperties["borderRadius"] | "circle";
}

/**
 * One shimmering placeholder block. Shape it with `width`/`height`/`radius`
 * or a `className`.
 *
 * @example
 * ```tsx
 * <Skeleton width="60%" height={20} />
 * <Skeleton width={40} height={40} radius="circle" />
 * ```
 */
export function Skeleton({ className, height = "1em", radius, width = "100%" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("rc-skeleton", className)}
      style={{
        borderRadius: radius === "circle" ? "50%" : radius,
        height,
        width,
      }}
    />
  );
}

export interface LoadingProps {
  className?: string;
  /** Screen-reader text (default `"Loading..."`). */
  label?: string;
  /** Number of text lines to sketch (default 3). */
  lines?: number;
}

/** An accessible loading region with a few skeleton lines. */
export function Loading({ className, label = "Loading...", lines = 3 }: LoadingProps) {
  return (
    <div aria-busy="true" className={cn("rc-loading", className)} role="status">
      <span className="rc-sr-only">{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list
        <Skeleton key={i} width={i === lines - 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}