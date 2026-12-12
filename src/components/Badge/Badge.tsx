import type { ComponentProps } from "react";
import { cn } from "../../utils";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

export type BadgeProps = ComponentProps<"span"> & { tone?: BadgeTone };

/**
 * A small label pill.
 *
 * @example
 * ```tsx
 * <Badge tone="success">Paid</Badge>
 * ```
 */
export function Badge({ className, tone = "neutral", ...rest }: BadgeProps) {
  return <span className={cn("rc-badge", `rc-badge--${tone}`, className)} {...rest} />;
}

export interface StatusBadgeProps {
  status: string;
  tones?: Record<string, BadgeTone>;
  className?: string;
}

const DEFAULT_STATUS_TONES: Record<string, BadgeTone> = {
  active: "success",
  banned: "danger",
  cancelled: "danger",
  completed: "success",
  confirmed: "success",
  failed: "danger",
  live: "success",
  paid: "success",
  pending: "warning",
  rejected: "danger",
  suspended: "danger",
  warned: "warning",
};

/**
 * A {@link Badge} for a snake_case status string: `"pending_review"` reads
 * "pending review", toned by `tones` (with sensible defaults).
 */
export function StatusBadge({ className, status, tones = DEFAULT_STATUS_TONES }: StatusBadgeProps) {
  const tone = tones[status] ?? (status.startsWith("pending") ? "warning" : "neutral");
  return (
    <Badge className={className} tone={tone}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}