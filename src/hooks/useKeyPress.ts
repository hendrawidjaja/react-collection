"use client";

import { useEffect, useRef } from "react";

/** Options for {@link useKeyPress}. `enabled` attaches the listener only while true (default `true`). */
export interface UseKeyPressOptions {
  enabled?: boolean;
}

/**
 * Run `handler` when `key` is pressed anywhere in the document, matched
 * case-insensitively against `KeyboardEvent.key`.
 *
 * The handler is held in a ref, so an inline arrow does not re-subscribe the
 * listener on every render.
 *
 * @example Close a dialog on ESC, only while it is open
 * ```tsx
 * useKeyPress("Escape", onClose, { enabled: open });
 * ```
 *
 * @example Several keys, one handler
 * ```tsx
 * useKeyPress(["Enter", "NumpadEnter"], submit);
 * ```
 */
export function useKeyPress(
  key: string | string[],
  handler: (event: KeyboardEvent) => void,
  { enabled = true }: UseKeyPressOptions = {},
): void {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  // A fresh array literal each render must not re-subscribe, so flatten to a string.
  const keys = (Array.isArray(key) ? key : [key]).map((k) => k.toLowerCase()).join("|");

  useEffect(() => {
    if (!enabled || !keys) return;
    const wanted = keys.split("|");

    const handleKeyDown = (event: KeyboardEvent) => {
      if (wanted.includes(event.key.toLowerCase())) handlerRef.current(event);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled, keys]);
}

/** Shorthand for `useKeyPress("Escape", callback, { enabled })`. */
export function useEscapeKey(callback: () => void, enabled = true): void {
  useKeyPress("Escape", callback, { enabled });
}
