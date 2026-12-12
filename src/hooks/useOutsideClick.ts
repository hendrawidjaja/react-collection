"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Call `callback` when a pointer goes down outside `ref`'s element. Use it to
 * close dropdowns and popovers.
 *
 * @example
 * ```tsx
 * const menuRef = useRef<HTMLDivElement>(null);
 * useOutsideClick(menuRef, () => setOpen(false), open);
 * ```
 */
export function useOutsideClick<T extends HTMLElement>(
  ref: RefObject<T | null>,
  callback: () => void,
  enabled = true,
): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!enabled) return;
    const handler = (event: PointerEvent) => {
      const target = event.target;
      if (ref.current && target instanceof Node && !ref.current.contains(target)) {
        callbackRef.current();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [enabled, ref]);
}
