"use client";

import { PropsWithChildren, type ReactNode, useEffect, useId, useRef } from "react";
import { cn } from "../../utils";
import { Button, type ButtonVariant } from "../Button";

/** One footer button of a {@link Modal}. `label` is also the React key. */
export interface ModalAction {
  disabled?: boolean;
  label: string;
  onClick: () => void;
  variant?: ButtonVariant;
}

/**
 * Props for {@link Modal}.
 *
 * - `open` / `onClose` — controlled visibility. `onClose` fires for ESC, a
 *   backdrop click, and the ✕ button.
 * - `actions` — footer buttons; `footer` replaces them with any node.
 * - `footerStart` — node pinned bottom-left (e.g. a "Report" link).
 * - `closeOnEsc` / `closeOnOverlayClick` / `showCloseButton` — default `true`.
 * - `size` — max width: `sm` 400px, `md` 520px (default), `lg` 720px.
 */
export interface ModalProps extends PropsWithChildren {
  actions?: ModalAction[];
  className?: string;
  closeLabel?: string;
  closeOnEsc?: boolean;
  closeOnOverlayClick?: boolean;
  footer?: ReactNode;
  footerStart?: ReactNode;
  onClose: () => void;
  open: boolean;
  showCloseButton?: boolean;
  size?: "sm" | "md" | "lg";
  title: ReactNode;
}

/**
 * Dialog on the native `<dialog>` element: top layer (no z-index or overflow
 * clipping), focus trap, inert background and ESC come from the browser.
 * Backdrop clicks close it through `closedby="any"`, with a pointer fallback
 * for browsers that lack it. Children unmount while closed, so media inside
 * stops playing.
 *
 * @example
 * ```tsx
 * <Modal
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="Cancel RSVP?"
 *   actions={[
 *     { label: "Keep", onClick: () => setOpen(false), variant: "secondary" },
 *     { label: "Cancel RSVP", onClick: cancel, variant: "danger" },
 *   ]}
 * >
 *   <p>This cannot be undone.</p>
 * </Modal>
 * ```
 */
export function Modal({
  actions,
  children,
  className,
  closeLabel = "Close",
  closeOnEsc = true,
  closeOnOverlayClick = true,
  footer,
  footerStart,
  onClose,
  open,
  showCloseButton = true,
  size = "md",
  title,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Lock page scroll while open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Backdrop-click fallback for browsers without `closedby`. Press and release
  // must both land outside, so a text selection dragged out does not close it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !closeOnOverlayClick || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    const handleDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const handleUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", handleDown);
    dialog.addEventListener("pointerup", handleUp);
    return () => {
      dialog.removeEventListener("pointerdown", handleDown);
      dialog.removeEventListener("pointerup", handleUp);
    };
  }, [closeOnOverlayClick]);

  const closedBy = closeOnOverlayClick ? "any" : closeOnEsc ? "closerequest" : "none";
  const hasFooter = Boolean(footer || footerStart || actions?.length);

  return (
    <dialog
      aria-labelledby={titleId}
      className={cn("rc-modal", `rc-modal--${size}`, className)}
      onCancel={(event) => {
        if (!closeOnEsc) event.preventDefault();
      }}
      onClose={() => {
        if (open) onClose();
      }}
      ref={dialogRef}
      {...({ closedby: closedBy } as Record<string, string>)}
    >
      {open && (
        <>
          <header className="rc-modal__header">
            <h2 className="rc-modal__title" id={titleId}>
              {title}
            </h2>
            {showCloseButton && (
              <Button aria-label={closeLabel} onClick={onClose} size="sm" variant="icon">
                <svg aria-hidden="true" fill="none" height="14" viewBox="0 0 14 14" width="14">
                  <path
                    d="M1 1l12 12M13 1L1 13"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.6"
                  />
                </svg>
              </Button>
            )}
          </header>

          <div className="rc-modal__content">{children}</div>

          {hasFooter && (
            <footer className="rc-modal__footer">
              {footerStart && <div className="rc-modal__footer-start">{footerStart}</div>}
              {footer ??
                (actions && actions.length > 0 && (
                  <div className="rc-modal__actions">
                    {actions.map((action) => (
                      <Button
                        disabled={action.disabled}
                        key={action.label}
                        onClick={action.onClick}
                        size="sm"
                        variant={action.variant ?? "primary"}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                ))}
            </footer>
          )}
        </>
      )}
    </dialog>
  );
}