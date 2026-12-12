/**
 * `<input type="datetime-local">` submits a naive wall clock (`2026-12-20T10:00`)
 * with no zone. This appends the browser's UTC offset so the user's 10:00 stays
 * their 10:00 on the server. Values that already carry a zone pass through.
 *
 * @param value - the raw input value; empty/blank yields `undefined`
 * @param offsetMinutes - minutes east of UTC, default `-new Date().getTimezoneOffset()`
 *
 * @example
 * ```ts
 * toInstant("2026-12-20T10:00", 420); // "2026-12-20T10:00:00+07:00"
 * toInstant("2026-12-20T10:00:00Z", 420); // unchanged
 * ```
 */
export function toInstant(
  value: string | undefined,
  offsetMinutes: number = -new Date().getTimezoneOffset(),
): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)) return raw;

  const withSeconds = raw.length === 16 ? `${raw}:00` : raw;
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hours = String(Math.floor(abs / 60)).padStart(2, "0");
  const minutes = String(abs % 60).padStart(2, "0");

  return `${withSeconds}${sign}${hours}:${minutes}`;
}

/**
 * True when `startsAt` is within `windowMs` from now (default 24h), allowing
 * `graceMs` into the past (default 2h) for things already under way.
 */
export function isHappeningSoon(
  startsAt: string | number | Date,
  now: Date = new Date(),
  { windowMs = 24 * 60 * 60 * 1000, graceMs = 2 * 60 * 60 * 1000 } = {},
): boolean {
  const delta = new Date(startsAt).getTime() - now.getTime();
  return delta >= -graceMs && delta <= windowMs;
}
