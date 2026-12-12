"use client";

import type { ComponentProps } from "react";
import { cn } from "../../utils";

export interface SegmentedOption<V extends string = string> {
  value: V;
  label: string;
}

export type SegmentedControlProps<V extends string = string> = Omit<
  ComponentProps<"div">,
  "onChange"
> & {
  options: readonly SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** `pill` fills the active option with the accent; `tabs` lifts it on a surface. */
  appearance?: "pill" | "tabs";
};

/**
 * A row of mutually exclusive buttons: a segmented control or a tab bar.
 * Each option is a toggle button with `aria-pressed`. `value`/`onChange` are
 * typed from the options, so `onChange` receives the option union.
 *
 * @example
 * ```tsx
 * <SegmentedControl
 *   options={[{ value: "asc", label: "Oldest" }, { value: "desc", label: "Newest" }]}
 *   value={sort}
 *   onChange={setSort}
 * />
 * ```
 */
export function SegmentedControl<V extends string = string>({
  appearance = "pill",
  className,
  onChange,
  options,
  value,
  ...rest
}: SegmentedControlProps<V>) {
  return (
    <div className={cn("rc-segmented", `rc-segmented--${appearance}`, className)} role="group" {...rest}>
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className="rc-segmented__option"
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}