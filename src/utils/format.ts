/**
 * Format a number as money with `Intl.NumberFormat`. Non-numeric input
 * renders as zero instead of `NaN`.
 *
 * @example
 * ```ts
 * formatCurrency(25000); // "Rp 25.000"
 * formatCurrency(19.9, { currency: "USD", locale: "en-US", maximumFractionDigits: 2 }); // "$19.90"
 * ```
 */
export function formatCurrency(
  value: number | string,
  {
    currency = "IDR",
    locale = "id-ID",
    maximumFractionDigits = 0,
  }: { currency?: string; locale?: string; maximumFractionDigits?: number } = {},
): string {
  const amount = typeof value === "number" ? value : Number(value);
  return new Intl.NumberFormat(locale, {
    currency,
    maximumFractionDigits,
    style: "currency",
  }).format(Number.isFinite(amount) ? amount : 0);
}

/** Indonesian rupiah shorthand for {@link formatCurrency}: `formatIDR(25000)` → `"Rp 25.000"`. */
export const formatIDR = (value: number | string): string => formatCurrency(value);

/**
 * Format a date in a fixed IANA time zone, independent of the viewer's zone.
 *
 * @example
 * ```ts
 * formatDateInZone("2026-12-20T03:00:00Z"); // "20 Dec 2026, 10:00" (Asia/Jakarta)
 * ```
 */
export function formatDateInZone(
  value: string | number | Date,
  {
    locale = "en-GB",
    timeZone = "Asia/Jakarta",
    options = {
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      year: "numeric",
    },
  }: { locale?: string; timeZone?: string; options?: Intl.DateTimeFormatOptions } = {},
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(date);
}

/**
 * Time left until `target` as `HH:MM:SS`, or `Nd HH:MM:SS` past a day.
 * Never negative: a past target reads `00:00:00`.
 *
 * @example
 * ```ts
 * countdownLabel("2026-12-24T00:00:00Z", new Date("2026-12-22T22:30:00Z")); // "1d 01:30:00"
 * ```
 */
export function countdownLabel(
  target: string | number | Date,
  now: Date | number = Date.now(),
): string {
  const targetMs = target instanceof Date ? target.getTime() : new Date(target).getTime();
  const nowMs = now instanceof Date ? now.getTime() : now;
  const diff = targetMs - nowMs;
  const seconds = Number.isFinite(diff) ? Math.max(0, Math.floor(diff / 1000)) : 0;
  const days = Math.floor(seconds / 86400);
  const pad = (n: number) => String(n).padStart(2, "0");
  const clock = `${pad(Math.floor((seconds % 86400) / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}
