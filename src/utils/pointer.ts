import type { PointerEvent as ReactPointerEvent } from "react";
export interface Position {
  x: number;
  y: number;
}

const KEY_STEPS: Record<string, [number, number]> = {
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
};

/** Clamp a percentage to 0–100, rounded to one decimal. */
export const clampPercent = (value: number): number =>
  Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;

/** `[dx, dy]` for an arrow key, or `null` for any other key. Use for keyboard nudging. */
export function arrowStep(key: string): [number, number] | null {
  return KEY_STEPS[key] ?? null;
}

/** Move a percentage position by `dx`/`dy`, staying inside 0–100. */
export function movePosition(from: Position, dx: number, dy: number): Position {
  return { x: clampPercent(from.x + dx), y: clampPercent(from.y + dy) };
}

/**
 * Follow one pointer from `pointerdown` until it is released or canceled, reporting the delta from the start point.
 * Ignores other pointers (multi-touch) and non-primary mouse buttons.
 *
 * @example Drag an element
 * ```tsx
 * <div onPointerDown={(e) => trackPointer(e, (dx, dy) => setOffset({ x: dx, y: dy }))} />
 * ```
 */
export function trackPointer(
  event: ReactPointerEvent<HTMLElement>,
  onMove: (dx: number, dy: number, move: PointerEvent) => void,
  onEnd?: (up: PointerEvent | null) => void,
): void {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();

  const { clientX, clientY, pointerId } = event;

  function move(next: PointerEvent) {
    if (next.pointerId !== pointerId) return;
    onMove(next.clientX - clientX, next.clientY - clientY, next);
  }

  function stop(last: PointerEvent) {
    if (last.pointerId !== pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", stop);
    window.removeEventListener("pointercancel", stop);
    onEnd?.(last.type === "pointerup" ? last : null);
  }

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", stop);
  window.addEventListener("pointercancel", stop);
}

/** The value of the nearest `data-drop-<group>` attribute under the pointer, if any. */
export function dropTargetAt(event: PointerEvent, group: string): string | null {
  const target = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest(`[data-drop-${group}]`);
  return target?.getAttribute(`data-drop-${group}`) ?? null;
}