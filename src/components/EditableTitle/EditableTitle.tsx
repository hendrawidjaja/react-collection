"use client";

import { type ElementType, useRef, useState } from "react";
import { cn } from "../../utils";

export interface EditableTitleProps {
  className?: string;
  /** Accessible name of the pencil button and the input. */
  editLabel: string;
  /** Shown while `value` is empty. */
  fallback: string;
  /** Heading element (default `h2`). */
  as?: ElementType;
  maxLength?: number;
  onChange: (value: string) => void;
  value: string;
}

/**
 * A heading with a pencil button that turns into an input. Enter or blur
 * saves (trimmed, only if changed); Escape cancels.
 *
 * @example
 * ```tsx
 * <EditableTitle value={name} onChange={rename} editLabel="Rename" fallback="Untitled" />
 * ```
 */
export function EditableTitle({
  as: Heading = "h2",
  className,
  editLabel,
  fallback,
  maxLength = 120,
  onChange,
  value,
}: EditableTitleProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);

  function finish() {
    if (draft !== null && !cancelled.current && draft.trim() !== value) onChange(draft.trim());
    setDraft(null);
  }

  if (draft === null) {
    return (
      <div className={cn("rc-editable-title", className)}>
        <Heading className="rc-editable-title__text">{value || fallback}</Heading>
        <button
          aria-label={`${editLabel}: ${value || fallback}`}
          className="rc-editable-title__button"
          onClick={() => {
            cancelled.current = false;
            setDraft(value);
          }}
          title={editLabel}
          type="button"
        >
          <svg aria-hidden="true" height="16" viewBox="0 0 24 24" width="16">
            <path
              d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4"
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <input
      aria-label={editLabel}
      // biome-ignore lint/a11y/noAutofocus: the user just asked to edit this title
      autoFocus
      className={cn("rc-input", "rc-editable-title__input", className)}
      maxLength={maxLength}
      onBlur={finish}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
      }}
      placeholder={fallback}
      value={draft}
    />
  );
}