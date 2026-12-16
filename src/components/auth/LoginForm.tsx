"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Mail, ShieldCheck } from "lucide-react";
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
  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginFieldErrors>({});
  const [banner, setBanner] = useState<AuthAlertState | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (banner) {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [banner]);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setBanner({
        variant: "error",
        message: "Please enter a valid email and password to continue.",
      });
      return;
    }

    // Wire this up tomorrow:
    // await authClient.signIn.email({ email, password, callbackURL: "/dashboard/..." })
    setBanner({
      variant: "error",
      message:
        "Invalid email or password. Please check your details and try again. (Sign-in will be connected to BetterAuth once MongoDB is configured.)",
    });
  }

  function handleGoogleSignIn() {
    setBanner({
      variant: "info",
      message:
        "Google sign-in is UI-ready. It will be wired to BetterAuth once the OAuth credentials and MongoDB are connected.",
    });
  }

  return (
    <div className="w-full">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-dark">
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
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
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
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          Sign In
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </form>

      <div className="mt-6 space-y-5">
        <AuthDivider />
        <GoogleButton label="Sign in with Google" onClick={handleGoogleSignIn} />
        <p className="text-center text-sm text-ink-soft">
          Do not have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-saffron-dark underline decoration-saffron/40 underline-offset-4 transition hover:text-saffron"
          >
            Please Register
          </Link>
        </p>
      </div>

      <div className="mt-6 border-t border-line/80 pt-5">
        <div className="flex items-start justify-center gap-2 text-ink-muted">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-saffron-dark" aria-hidden="true" />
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
