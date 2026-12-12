/**
 * A clock corrected by the server's time, so countdowns and "is it live yet"
 * checks don't trust a wrong device clock.
 *
 * @example
 * ```ts
 * const clock = createServerClock(async () => {
 *   const res = await fetch("/api/time", { cache: "no-store" });
 *   return (await res.json()).serverTime; // ISO string
 * });
 * await clock.sync();
 * clock.now(); // Date, server-aligned
 * ```
 */
export interface ServerClock {
  /** Current server-aligned time. */
  now: () => Date;
  /** Milliseconds the server is ahead of this device (negative if behind). */
  offsetMs: () => number;
  /** Fetch the server time and update the offset. Resolves with the new offset. */
  sync: () => Promise<number>;
}

export function createServerClock(
  fetchServerTime: () => Promise<string | number | Date>,
): ServerClock {
  let offset = 0;
  return {
    now: () => new Date(Date.now() + offset),
    offsetMs: () => offset,
    sync: async () => {
      const startedAt = Date.now();
      const value = await fetchServerTime();
      const serverMs = value instanceof Date ? value.getTime() : new Date(value).getTime();
      if (!Number.isFinite(serverMs)) throw new Error("Server returned an invalid time");
      // Assume the server stamped the response halfway through the round trip.
      const midpoint = startedAt + (Date.now() - startedAt) / 2;
      offset = serverMs - midpoint;
      return offset;
    },
  };
}
