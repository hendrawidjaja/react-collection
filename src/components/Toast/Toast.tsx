"use client";

import { createContext, type ReactNode, use, useCallback, useMemo, useState } from "react";
import { cn } from "../../utils";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

export interface ToastApi {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastApi | undefined>(undefined);

export interface ToastProviderProps {
  children: ReactNode;
  /** Auto-dismiss delay in ms (default 4000). */
  duration?: number;
  dismissLabel?: string;
}

const ICONS: Record<ToastType, string> = { error: "!", info: "i", success: "✓" };

/**
 * Stacked, auto-dismissing toasts in the bottom-right corner. Wrap the app,
 * then call `useToast().showToast(...)` anywhere below.
 *
 * @example
 * ```tsx
 * <ToastProvider><App /></ToastProvider>
 *
 * const { showToast } = useToast();
 * showToast("Saved");
 * showToast("Could not save", "error");
 * ```
 */
export function ToastProvider({
  children,
  dismissLabel = "Dismiss",
  duration = 4000,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => remove(id), duration);
    },
    [duration, remove],
  );

  const api = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext value={api}>
      {children}
      <div aria-live="polite" className="rc-toasts">
        {toasts.map((toast) => (
          <div
            className={cn("rc-toast", `rc-toast--${toast.type}`)}
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
          >
            <span aria-hidden="true" className="rc-toast__icon">
              {ICONS[toast.type]}
            </span>
            <p className="rc-toast__message">{toast.message}</p>
            <button
              aria-label={dismissLabel}
              className="rc-toast__close"
              onClick={() => remove(toast.id)}
              type="button"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

/** Access the nearest {@link ToastProvider}. Throws outside one. */
export function useToast(): ToastApi {
  const context = use(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
}