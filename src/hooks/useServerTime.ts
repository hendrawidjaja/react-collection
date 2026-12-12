"use client";

import { useEffect, useState } from "react";
import type { ServerClock } from "../utils";

export interface ServerTimeState {
  now: Date;
  offsetMs: number;
  synced: boolean;
}

/**
 * A ticking, server-aligned `now` for countdowns. Re-syncs the clock every
 * `syncEveryMs` (default 60s) and ticks every `tickMs` (default 1s).
 *
 * @example
 * ```tsx
 * const clock = createServerClock(fetchServerTime); // module scope
 * const { now } = useServerTime(clock);
 * <span>{countdownLabel(event.startsAt, now)}</span>
 * ```
 */
export function useServerTime(
  clock: ServerClock,
  { syncEveryMs = 60_000, tickMs = 1_000 } = {},
): ServerTimeState {
  const [state, setState] = useState<ServerTimeState>(() => ({
    now: clock.now(),
    offsetMs: clock.offsetMs(),
    synced: false,
  }));

  useEffect(() => {
    let active = true;
    const sync = async () => {
      try {
        const offsetMs = await clock.sync();
        if (active) setState({ now: clock.now(), offsetMs, synced: true });
      } catch {
        if (active) setState((s) => ({ ...s, synced: false }));
      }
    };

    void sync();
    const syncTimer = window.setInterval(() => void sync(), syncEveryMs);
    const tickTimer = window.setInterval(
      () => setState((s) => ({ ...s, now: clock.now() })),
      tickMs,
    );
    return () => {
      active = false;
      window.clearInterval(syncTimer);
      window.clearInterval(tickTimer);
    };
  }, [clock, syncEveryMs, tickMs]);

  return state;
}