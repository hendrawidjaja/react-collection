"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyToClipboard } from "../utils";

/**
 * Copy any value (objects become pretty JSON) and expose a short-lived
 * `copied` flag for "Copied!" feedback.
 *
 * @example
 * ```tsx
 * const { copy, copied } = useCopyToClipboard();
 * <button onClick={() => copy(url)}>{copied ? "Copied!" : "Copy link"}</button>
 * ```
 */
export function useCopyToClipboard(resetAfterMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (value: unknown): Promise<boolean> => {
      const ok = await copyToClipboard(value);
      setCopied(ok);
      clearTimeout(timer.current);
      if (ok && resetAfterMs > 0) timer.current = setTimeout(() => setCopied(false), resetAfterMs);
      return ok;
    },
    [resetAfterMs],
  );

  return { copied, copy };
}