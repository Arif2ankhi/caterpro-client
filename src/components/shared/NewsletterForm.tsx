"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { EMAIL_PATTERN } from "@/lib/validators";
import { useToast } from "./ToastProvider";

export function NewsletterForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!EMAIL_PATTERN.test(value)) {
      const message = "Please enter a valid email address.";
      setError(message);
      toast({ variant: "error", title: "Check your email", description: message });
      return;
    }

    // UI only — no subscription API yet.
    setError(null);
    setEmail("");
    setSubscribed(true);
    toast({
      variant: "success",
      title: "You're on the list!",
      description: "Watch your inbox for seasonal menus and hosting ideas.",
    });
  }

  if (subscribed) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-saffron/30 bg-white/5 p-4"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-saffron text-white">
          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
        </span>
        <div className="text-sm">
          <p className="font-semibold text-white">You&apos;re on the list!</p>
          <p className="mt-0.5 text-stone-400">
            We&apos;ll send our next seasonal menu your way.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 pl-4 transition focus-within:border-saffron/70 focus-within:bg-white/10">
        <Mail className="size-4 shrink-0 text-stone-400" aria-hidden="true" />
        <input
          id="newsletter-email"
          name="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "newsletter-error" : "newsletter-hint"}
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-white transition hover:bg-saffron-light hover:text-ink"
          aria-label="Subscribe to the newsletter"
        >
          Join
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p id="newsletter-error" role="alert" className="pl-4 text-xs text-red-300">
          {error}
        </p>
      ) : (
        <p id="newsletter-hint" className="pl-4 text-xs text-stone-500">
          One thoughtful email a month. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
