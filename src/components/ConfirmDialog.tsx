"use client";

import { useEffect } from "react";
import { AlertTriangle, HelpCircle, Loader2 } from "lucide-react";

export interface ConfirmDialogProps {
  open?: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open = true,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = variant === "danger";
  const Icon = isDanger ? AlertTriangle : HelpCircle;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <button
        type="button"
        aria-label={`${cancelText} and close dialog`}
        onClick={() => {
          if (!loading) onCancel();
        }}
        className="absolute inset-0 bg-night/60 backdrop-blur-sm"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-ink shadow-warm-lg dark:border-white/10 dark:bg-[#1C1917] dark:text-stone-100"
      >
        <div className="flex items-start gap-4">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full border ${
              isDanger
                ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300"
                : "border-saffron/25 bg-saffron-tint text-saffron-accent dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300"
            }`}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="confirm-dialog-title"
              className="font-display text-xl font-semibold tracking-tight text-ink dark:text-stone-50"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-description"
              className="mt-2 text-sm leading-relaxed text-ink-soft dark:text-stone-400"
            >
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-transparent px-5 text-sm font-semibold text-ink transition hover:border-saffron/40 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:text-stone-200 dark:hover:border-white/30 dark:hover:bg-white/5"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${
              isDanger
                ? "bg-red-600 shadow-[0_10px_24px_-12px_rgba(220,38,38,0.9)] hover:bg-red-700"
                : "bg-saffron shadow-[0_10px_24px_-12px_rgba(217,119,6,0.9)] hover:bg-saffron-dark"
            }`}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
