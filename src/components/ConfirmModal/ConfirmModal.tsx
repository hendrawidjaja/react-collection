"use client";

import { Button } from "../Button";
import { Modal } from "../Modal";

export interface ConfirmModalProps {
  body: string;
  /** Disables both buttons and runs the loading shimmer on the confirm button. */
  busy?: boolean;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
  tone?: "default" | "danger";
}

/**
 * A yes/no {@link Modal}. Pair it with `useConfirm()` for async actions:
 * `<ConfirmModal {...confirmState.props} />`.
 *
 * @example
 * ```tsx
 * <ConfirmModal
 *   open={open}
 *   title="Delete entry?"
 *   body={`"${item.name}" will be removed permanently.`}
 *   confirmLabel="Delete"
 *   tone="danger"
 *   onCancel={() => setOpen(false)}
 *   onConfirm={remove}
 * />
 * ```
 */
export function ConfirmModal({
  body,
  busy = false,
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  onCancel,
  onConfirm,
  open,
  title,
  tone = "default",
}: ConfirmModalProps) {
  return (
    <Modal
      closeOnEsc={!busy}
      closeOnOverlayClick={!busy}
      footer={
        <div className="rc-modal__actions">
          <Button disabled={busy} onClick={onCancel} size="sm" variant="secondary">
            {cancelLabel}
          </Button>
          <Button
            isLoading={busy}
            loadingText={confirmLabel}
            onClick={onConfirm}
            size="sm"
            variant={tone === "danger" ? "danger" : "primary"}
          >
            {confirmLabel}
          </Button>
        </div>
      }
      onClose={onCancel}
      open={open}
      showCloseButton={!busy}
      size="sm"
      title={title}
    >
      <p className="rc-confirm__body">{body}</p>
    </Modal>
  );
}
