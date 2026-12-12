/**
 * Turn any value into clipboard text: `null`/`undefined` → `""`, objects →
 * pretty JSON, everything else → `String(value)`.
 */
export function toClipboardText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

/**
 * Copy a value with the async Clipboard API. Resolves `true` on success and
 * `false` when the API is missing (server, insecure origin) or the write is
 * refused, so callers never need a try/catch.
 *
 * @example
 * ```ts
 * if (await copyToClipboard(link)) toast("Link copied");
 * ```
 */
export async function copyToClipboard(value: unknown): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(toClipboardText(value));
    return true;
  } catch {
    return false;
  }
}
