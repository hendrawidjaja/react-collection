export type ByteSource = ArrayBuffer | Uint8Array;

const asBytes = (input: ByteSource): Uint8Array =>
  input instanceof Uint8Array ? input : new Uint8Array(input);

const hasSignature = (bytes: Uint8Array, signature: readonly number[], offset = 0): boolean =>
  signature.every((byte, index) => bytes[offset + index] === byte);

const hasAscii = (bytes: Uint8Array, text: string, offset: number): boolean =>
  hasSignature(
    bytes,
    Array.from(text, (character) => character.charCodeAt(0)),
    offset,
  );

/**
 * Detect a file's real type from its first bytes ("magic numbers") instead of
 * trusting its extension or the browser-reported MIME. Recognises JPEG, PNG,
 * GIF, WebP, MP4, WebM and PDF; returns `null` otherwise.
 *
 * @example
 * ```ts
 * const head = await file.slice(0, 16).arrayBuffer();
 * detectMimeFromBytes(head); // "image/png"
 * ```
 */
export function detectMimeFromBytes(input: ByteSource): string | null {
  const bytes = asBytes(input);
  if (hasSignature(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (hasSignature(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (hasAscii(bytes, "GIF87a", 0) || hasAscii(bytes, "GIF89a", 0)) return "image/gif";
  if (hasAscii(bytes, "RIFF", 0) && hasAscii(bytes, "WEBP", 8)) return "image/webp";
  if (hasAscii(bytes, "ftyp", 4)) return "video/mp4";
  if (hasSignature(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return "video/webm";
  if (hasAscii(bytes, "%PDF-", 0)) return "application/pdf";
  return null;
}

/** True when the bytes' detected MIME is in `allowed`. */
export function isAllowedMime(input: ByteSource, allowed: readonly string[]): boolean {
  const mime = detectMimeFromBytes(input);
  return mime !== null && allowed.includes(mime);
}
