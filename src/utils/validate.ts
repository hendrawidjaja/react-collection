const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LEET_MAP: Record<string, string> = {
  "!": "i",
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "9": "g",
  "@": "a",
  $: "s",
  l: "i",
  "|": "i",
};

const normalizeBlacklistText = (value: string): string =>
  value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .split("")
    .map((character) => LEET_MAP[character] ?? character)
    .join("")
    .replace(/[^a-z0-9]/g, "")
    .replace(/(.)\1+/g, "$1");

export const isValidUuid = (value: string | null | undefined): boolean =>
  typeof value === "string" && UUID_PATTERN.test(value);

/** Lowercase kebab-case, 1–120 characters. */
export const isValidSlug = (value: string | null | undefined): boolean =>
  typeof value === "string" && value.length > 0 && value.length <= 120 && SLUG_PATTERN.test(value);

/** A pragmatic shape check, not RFC 5322. */
export const isValidEmail = (value: string | null | undefined): boolean =>
  typeof value === "string" && EMAIL_PATTERN.test(value.trim());

export const isNonEmpty = (value: string | null | undefined): boolean =>
  typeof value === "string" && value.trim().length > 0;

/**
 * True when `value` contains any blacklisted term, after folding accents,
 * case, leetspeak (`4` → `a`, `$` → `s` …), punctuation and repeated letters.
 * Catches `"B.@.d W0rrd"` for the term `"bad word"`.
 */
export function matchesBlacklist(
  value: string | null | undefined,
  blacklist: readonly string[],
): boolean {
  if (typeof value !== "string") return false;
  const normalizedValue = normalizeBlacklistText(value);
  if (normalizedValue.length === 0) return false;
  return blacklist.some((term) => {
    const normalizedTerm = normalizeBlacklistText(term);
    return normalizedTerm.length > 0 && normalizedValue.includes(normalizedTerm);
  });
}

/**
 * Collapse whitespace and Title-Case a personal name.
 * `"  john   DOE "` → `"John DOE"` (only first letters are raised).
 */
export const normalizeName = (value: string): string =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
