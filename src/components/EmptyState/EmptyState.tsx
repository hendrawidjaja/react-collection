import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../utils";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

const DefaultIcon = () => (
  <svg aria-hidden="true" fill="none" height="36" viewBox="0 0 24 24" width="36">
    <rect height="14" rx="3" stroke="currentColor" strokeWidth="1.5" width="18" x="3" y="5" />
    <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

/**
 * Placeholder for an empty list or search. Children render below, e.g. a CTA.
 *
 * @example
 * ```tsx
 * <EmptyState title="No events yet" description="Create your first one.">
 *   <Button onClick={create}>New event</Button>
 * </EmptyState>
 * ```
 */
export function EmptyState({
  children,
  className,
  description,
  icon,
  title = "Nothing here yet",
  ...rest
}: EmptyStateProps) {
  return (
    <div className={cn("rc-empty", className)} {...rest}>
      <span className="rc-empty__icon">{icon ?? <DefaultIcon />}</span>
      <p className="rc-empty__title">{title}</p>
      {description && <p className="rc-empty__description">{description}</p>}
      {children}
    </div>
  );
}