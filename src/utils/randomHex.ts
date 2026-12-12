/**
 * A cryptographically random lowercase hex string, `bytes * 2` characters long.
 * Handy for slugs and ids that must not be guessable.
 *
 * @example
 * ```ts
 * randomHex(); // "9f3a0c71e2b4"
 * ```
 */
export function randomHex(bytes = 6): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
