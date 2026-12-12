"use client";

import type { ComponentProps } from "react";
import { cn } from "../../utils";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "plain" | "icon";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

/**
 * Props for {@link Button}. Every native `<button>` attribute is forwarded,
 * including `ref` (React 19: a plain prop, no `forwardRef`).
 *
 * - `variant` — `primary` (filled accent), `secondary` (outlined), `danger`,
 *   `ghost` (borderless, hover tint), `plain` (inherits the surface colour),
 *   `icon` (square, for an icon-only button: pass `aria-label`).
 * - `size` — `sm` / `md` / `lg` / `xl`.
 * - `isLoading` — disables the button and runs a skeleton shimmer across it,
 *   showing `loadingText` if given (otherwise the children stay, so the width
 *   doesn't jump).
 * - `fullWidth` — stretch to the container width.
 */
export interface ButtonProps extends ComponentProps<"button"> {
  fullWidth?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
}

/**
 * The button primitive. Defaults to `type="button"` so it never submits a form
 * by accident.
 *
 * @example
 * ```tsx
 * <Button onClick={save}>Save</Button>
 * <Button variant="secondary" size="sm">Cancel</Button>
 * <Button isLoading={isPending} loadingText="Saving...">Save</Button>
 * <Button variant="icon" aria-label="Close">✕</Button>
 * ```
 */
export function Button({
  children,
  className,
  disabled,
  fullWidth = false,
  isLoading = false,
  loadingText,
  size = "md",
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      aria-busy={isLoading || undefined}
      className={cn(
        "rc-btn",
        `rc-btn--${variant}`,
        `rc-btn--${size}`,
        fullWidth && "rc-btn--full",
        isLoading && "rc-btn--loading",
        className,
      )}
      disabled={disabled || isLoading}
      type={type}
      {...props}
    >
      {isLoading && loadingText ? loadingText : children}
    </button>
  );
}