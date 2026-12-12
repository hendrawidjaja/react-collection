"use client";

import { type ClipboardEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../utils";

/**
 * Props for {@link OtpInput}.
 *
 * - `value` / `onChange` — controlled digits string; set `""` to clear.
 * - `length` — number of boxes (default 6).
 * - `onComplete` — fired once every box is filled.
 * - `onSubmit` — fired on Enter.
 * - `autoFocus` — focus the first box on mount (default `true`).
 */
export interface OtpInputProps {
  autoFocus?: boolean;
  disabled?: boolean;
  error?: string;
  label?: string;
  length?: number;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  onSubmit?: () => void;
  value: string;
}

/**
 * One-digit-per-box verification code input: auto-advance on type, Backspace
 * walks back, arrows move, paste spreads across boxes, Enter submits.
 *
 * @example
 * ```tsx
 * const [code, setCode] = useState("");
 * <OtpInput label="Verification code" value={code} onChange={setCode} onComplete={verify} />
 * ```
 */
export function OtpInput({
  autoFocus = true,
  disabled = false,
  error,
  label,
  length = 6,
  onChange,
  onComplete,
  onSubmit,
  value,
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [chars, setChars] = useState<string[]>(() =>
    Array.from({ length }, (_, i) => value[i] ?? ""),
  );
  const autoId = useId();
  const inputId = `rc-otp-${autoId}`;
  const errorId = `${inputId}-error`;

  useEffect(() => {
    if (autoFocus) inputRefs.current[0]?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (value === "") setChars(Array.from({ length }, () => ""));
  }, [value, length]);

  const commit = (next: string[]) => {
    setChars(next);
    const code = next.join("");
    onChange(code);
    if (code.length === length && next.every(Boolean)) onComplete?.(code);
  };

  const focusBox = (index: number) => {
    inputRefs.current[Math.max(0, Math.min(index, length - 1))]?.focus();
  };

  const distribute = (start: number, raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, length - start);
    if (!digits) return;
    const next = [...chars];
    digits.split("").forEach((digit, offset) => {
      next[start + offset] = digit;
    });
    commit(next);
    focusBox(start + digits.length);
  };

  const handleInput = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (digits.length > 1) {
      distribute(index, digits);
      return;
    }
    const next = [...chars];
    next[index] = digits;
    commit(next);
    if (digits) focusBox(index + 1);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSubmit?.();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusBox(index + 1);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (chars[index]) {
        const next = [...chars];
        next[index] = "";
        commit(next);
      } else {
        focusBox(index - 1);
      }
    }
  };

  const handlePaste = (index: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    distribute(index, e.clipboardData.getData("text"));
  };

  return (
    <div className="rc-otp">
      {label && (
        <label className="rc-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="rc-otp__boxes">
        {chars.map((char, index) => (
          <input
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-label={`Digit ${index + 1}`}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            className={cn("rc-otp__box", error && "rc-otp__box--error")}
            disabled={disabled}
            id={index === 0 ? inputId : undefined}
            inputMode="numeric"
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length slot list
            key={index}
            maxLength={length}
            onChange={(e) => handleInput(index, e.target.value)}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            value={char}
          />
        ))}
      </div>
      {error && (
        <span className="rc-field__error" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}