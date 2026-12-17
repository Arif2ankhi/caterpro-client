"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Camera, Loader2, Trash2 } from "lucide-react";
import { optimizeImageFile, validateImageFile } from "@/lib/image";
import { UserAvatar } from "./UserAvatar";

interface ProfilePhotoPickerProps {
  name?: string | null;
  value: string | null;
  onChange: (next: string | null) => void;
  onUploaded?: (fileName: string) => void;
  onRemoved?: () => void;
  onError?: (message: string) => void;
  disabled?: boolean;
  inputId?: string;
  helperText?: string;
}

export function ProfilePhotoPicker({
  name,
  value,
  onChange,
  onUploaded,
  onRemoved,
  onError,
  disabled = false,
  inputId = "profile-photo-input",
  helperText = "JPG, PNG, WEBP or GIF up to 5 MB. Your photo is saved to your account for any role.",
}: ProfilePhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewOverride, setPreviewOverride] = useState<string | null | undefined>(
    undefined
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const displayImage = previewOverride === undefined ? value : previewOverride;
  const hasPhoto = Boolean(displayImage);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      onError?.(validationError);
      return;
    }

    setError(null);
    setIsProcessing(true);

    // Show the picked file immediately before compression finishes.
    const quickUrl = URL.createObjectURL(file);
    setPreviewOverride(quickUrl);
    setFileName(file.name);

    try {
      const optimized = await optimizeImageFile(file);
      setPreviewOverride(optimized);
      onChange(optimized);
      onUploaded?.(file.name);
      window.setTimeout(() => URL.revokeObjectURL(quickUrl), 1500);
    } catch {
      URL.revokeObjectURL(quickUrl);
      setPreviewOverride(value);
      setFileName(null);
      const message = "We couldn't read that image. Please choose another photo.";
      setError(message);
      onError?.(message);
    } finally {
      setIsProcessing(false);
    }
  }

  function handleRemove() {
    setPreviewOverride(null);
    setFileName(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onChange(null);
    onRemoved?.();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative shrink-0">
          <UserAvatar
            name={name}
            image={displayImage}
            className="size-20 text-lg ring-2 ring-saffron/35 ring-offset-2 ring-offset-surface"
          />
          {isProcessing ? (
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/50 text-white">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id={inputId}
            name="profilePhoto"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={disabled || isProcessing}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || isProcessing}
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="size-4" aria-hidden="true" />
              )}
              {isProcessing
                ? "Preparing photo..."
                : hasPhoto
                  ? "Change photo"
                  : "Upload photo"}
            </button>
            {hasPhoto ? (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isProcessing}
                className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-line bg-cream/60 px-4 text-sm font-semibold text-ink-soft transition hover:border-red-300 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-400/50 dark:hover:text-red-400"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              {fileName ? `${fileName} — ` : ""}
              {helperText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
