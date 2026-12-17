"use client";

import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface GoogleButtonProps {
  label: string;
  callbackURL?: string;
  errorCallbackURL?: string;
  disabled?: boolean;
  onStart?: () => void;
  onError?: (message: string) => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

export function GoogleButton({
  label,
  callbackURL = "/",
  errorCallbackURL,
  disabled = false,
  onStart,
  onError,
}: GoogleButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);
  const isDisabled = disabled || isLoading;

  async function handleClick() {
    if (disabled || inFlightRef.current) return;

    inFlightRef.current = true;
    setIsLoading(true);
    onStart?.();

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        ...(errorCallbackURL ? { errorCallbackURL } : {}),
      });

      if (error) {
        const message =
          error.message ||
          "We couldn't start Google sign-in right now. Please try again.";
        inFlightRef.current = false;
        setIsLoading(false);
        onError?.(message);
      }
      // On success the browser is redirected to Google; keep the loading state.
    } catch {
      inFlightRef.current = false;
      setIsLoading(false);
      onError?.(
        "Something went wrong while connecting to Google. Please try again."
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-saffron/40 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isLoading ? (
        <Loader2 className="size-5 animate-spin text-ink-muted" aria-hidden="true" />
      ) : (
        <GoogleIcon />
      )}
      {isLoading ? "Connecting to Google..." : label}
    </button>
  );
}
