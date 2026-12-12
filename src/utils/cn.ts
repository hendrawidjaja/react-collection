/**
 * Values accepted by {@link cn}: strings, numbers, nested arrays, and
 * `{ className: condition }` dictionaries. Falsy values are skipped.
 */
export type ClassValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | ClassArray
  | ClassDictionary;

export interface ClassDictionary {
  [id: string]: boolean | undefined | null;
}

export interface ClassArray extends Array<ClassValue> {}

/**
 * Join class names, dropping falsy values. A dependency-free `clsx`.
 *
 * @example
 * ```tsx
 * <div className={cn("card", isActive && "card--active", { "card--error": hasError })} />
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (typeof input === "string" || typeof input === "number") {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      const nested = cn(...input);
      if (nested) classes.push(nested);
    } else if (typeof input === "object") {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }

  return classes.join(" ").trim();
}
