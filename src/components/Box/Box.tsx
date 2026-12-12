import type { ComponentPropsWithoutRef, ElementType } from "react";

export type BoxProps<T extends ElementType = "div"> = { as?: T } & Omit<
  ComponentPropsWithoutRef<T>,
  "as"
>;

/**
 * A polymorphic wrapper: renders a `div` by default or any element/component
 * passed in `as`, with that element's props type-checked.
 *
 * @example
 * ```tsx
 * <Box as="section" className="card">…</Box>
 * <Box as="a" href="/docs">Docs</Box>
 * ```
 */
export function Box<T extends ElementType = "div">({ as, ...props }: BoxProps<T>) {
  const Component: ElementType = as ?? "div";
  return <Component {...props} />;
}
