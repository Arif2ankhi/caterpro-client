"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { authClient } from "@/lib/auth-client";
import { AuthAlert, type AuthAlertState } from "./AuthAlert";
import { AuthDivider } from "./AuthDivider";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { fieldBase, fieldState, labelClass } from "./field-styles";
import {
  validateLoginForm,
  type LoginFieldErrors,
  type LoginFormValues,
} from "@/lib/validators";

const platformRoles = ["CUSTOMER", "MANAGER", "ADMIN"] as const;

type LoginField = keyof LoginFormValues;

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginFieldErrors>({});
  const [banner, setBanner] = useState<AuthAlertState | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (banner) {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [banner]);

  // Show a friendly message when the auth handler redirects back with ?error=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("error");
    if (!code) return;

    const message =
      code === "access_denied"
        ? "Google sign-in was cancelled. You can try again whenever you're ready."
        : /state/i.test(code)
          ? "Your Google sign-in session expired or didn't match this browser. Open the site at http://localhost:3000, then try again without switching tabs."
          : code === "invalid_code"
            ? "Google rejected the sign-in because the Google OAuth credentials in web/.env are invalid. Check GOOGLE_CLIENT_SECRET and try again."
            : "We couldn't complete Google sign-in. Please try again.";

    setBanner({ variant: "error", message });
    params.delete("error");
    const query = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, []);

  function updateField(field: LoginField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    setBanner(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const message = "Please enter a valid email and password to continue.";
      setBanner({ variant: "error", message });
      toast({
        variant: "error",
        title: "Sign in needs your attention",
        description: message,
      });
      return;
    }

    setIsSubmitting(true);
    setBanner(null);

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
        rememberMe: true,
      });

      if (error) {
        const isCredentialError = /invalid|credential|password|unauthorized/i.test(
          error.message ?? ""
        );
        const message = isCredentialError
          ? "Invalid email or password. Please check your details and try again."
          : error.message || "We couldn't sign you in right now. Please try again.";
        setBanner({ variant: "error", message });
        toast({
          variant: "error",
          title: "Sign in failed",
          description: message,
        });
        return;
      }

      const displayName =
        data?.user?.name?.trim() || values.email.trim().split("@")[0] || "friend";
      toast({
        variant: "success",
        title: `Welcome back, ${displayName}!`,
        description: "You're signed in — opening your dashboard.",
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      const message = "Something went wrong while signing in. Please try again.";
      setBanner({ variant: "error", message });
      toast({
        variant: "error",
        title: "Sign in failed",
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
          Sign in
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Welcome back to the table.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Sign in to pick up where you left off — follow your bookings, revisit menus and
          keep your event plans simmering.
        </p>
      </div>

      {banner ? (
        <div ref={bannerRef} className="mt-6">
          <AuthAlert variant={banner.variant} message={banner.message} />
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* Email */}
        <div>
          <label htmlFor="loginEmail" className={labelClass}>
            Email
          </label>
          <div className="relative mt-2">
            <Mail
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="loginEmail"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "loginEmail-error" : undefined}
              className={`${fieldBase} pl-11 pr-4 ${fieldState(Boolean(errors.email))}`}
            />
          </div>
          {errors.email ? (
            <p
              id="loginEmail-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {errors.email}
            </p>
          ) : null}
        </div>

        {/* Password */}
        <PasswordInput
          id="loginPassword"
          label="Password"
          value={values.password}
          onChange={(value) => updateField("password", value)}
          error={errors.password}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 space-y-5">
        <AuthDivider />
        <GoogleButton
          label="Sign in with Google"
          disabled={isSubmitting}
          onStart={() => setBanner(null)}
          onError={(message) => {
            setBanner({ variant: "error", message });
            toast({
              variant: "error",
              title: "Google sign-in failed",
              description: message,
            });
          }}
        />
        <p className="text-center text-sm text-ink-soft">
          Do not have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-saffron-accent underline decoration-saffron/40 underline-offset-4 transition hover:text-saffron"
          >
            Please Register
          </Link>
        </p>
      </div>

      <div className="mt-6 border-t border-line/80 pt-5">
        <div className="flex items-start justify-center gap-2 text-ink-muted">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-saffron-accent" aria-hidden="true" />
          <p className="text-center text-[0.62rem] font-bold uppercase leading-relaxed tracking-[0.18em]">
            Platform roles: sign in with your assigned role
          </p>
        </div>
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-2" aria-label="Supported platform roles">
          {platformRoles.map((role) => (
            <li
              key={role}
              className="rounded-full border border-line bg-cream px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-soft"
            >
              {role}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
