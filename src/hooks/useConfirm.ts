"use client";

import { useCallback, useState } from "react";

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  /** Runs on confirm. While its promise is pending the dialog shows `busy`. */
  onConfirm: () => unknown | Promise<unknown>;
}

/**
 * Headless state for a confirm dialog: ask with `confirm(request)`, then spread
 * `props` onto `<ConfirmModal />`. Async `onConfirm` keeps the dialog open
 * and busy until it settles; a rejection keeps it open so the user can retry.
 *
 * @example
 * ```tsx
 * const { confirm, props } = useConfirm();
 *
 * <Button variant="danger" onClick={() => confirm({
 *   title: "Delete event?",
 *   body: "This cannot be undone.",
 *   tone: "danger",
 *   onConfirm: () => deleteEvent(id),
 * })}>Delete</Button>
 * <ConfirmModal {...props} />
 * ```
 */
export function useConfirm() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const [pending, setPending] = useState(false);

  const confirm = useCallback((next: ConfirmRequest) => setRequest(next), []);

  const onConfirm = useCallback(async () => {
    if (!request) return;
    setPending(true);
    try {
      await request.onConfirm();
      setRequest(null);
    } finally {
      setPending(false);
    }
  }, [request]);

  const onCancel = useCallback(() => {
    if (!pending) setRequest(null);
  }, [pending]);

  return {
    confirm,
    pending,
    props: {
      body: request?.body ?? "",
      busy: pending,
      cancelLabel: request?.cancelLabel,
      confirmLabel: request?.confirmLabel ?? "Confirm",
      onCancel,
      onConfirm: () => void onConfirm().catch(() => undefined),
      open: request !== null,
      title: request?.title ?? "",
      tone: request?.tone ?? "default",
    },
  };
}
