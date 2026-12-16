"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import {
  isValidHttpUrl,
  passwordRules,
  validateRegisterForm,
  type RegisterField,
  type RegisterFieldErrors,
  type RegisterFormValues,
} from "@/lib/validators";

type BannerKind = "error" | "success" | "info";

interface BannerState {
  kind: BannerKind;
  message: string;
}

const bannerStyles: Record<BannerKind, string> = {
  error: "border-red-200 bg-red-50 text-red-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-saffron/25 bg-saffron-tint text-saffron-dark",
};

const controlBase =
  "h-12 w-full rounded-2xl border bg-cream/60 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:bg-white focus:ring-4";

const controlState = (hasError: boolean) =>
  hasError
    ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-100"
    : "border-line hover:border-line-strong focus:border-saffron focus:ring-saffron/10";

function BannerIcon({ kind }: { kind: BannerKind }) {
  if (kind === "error") {
    return <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />;
  }
  if (kind === "success") {
    return <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />;
  }
  return <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />;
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

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>({
    fullName: "",
    photoUrl: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [banner, setBanner] = useState<BannerState | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (banner) {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [banner]);

  const photoPreview = useMemo(() => {
    const raw = values.photoUrl.trim();
    if (!raw || !isValidHttpUrl(raw)) return null;
    return raw;
  }, [values.photoUrl]);

  const passedCount = passwordRules.filter((rule) => rule.test(values.password)).length;
  const hasPassword = values.password.length > 0;
  const allRulesPassed = passedCount === passwordRules.length;
  const strengthLabel = !hasPassword
    ? "Enter a password"
    : allRulesPassed
      ? "Strong password"
      : passedCount >= 2
        ? "Almost there"
        : "Keep going";
  const strengthSegmentColor = allRulesPassed
    ? "bg-emerald-500"
    : passedCount >= 2
      ? "bg-saffron"
      : "bg-red-400";

  function updateField(field: RegisterField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    if (field === "photoUrl") setPhotoFailed(false);
    setBanner(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRegisterForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setBanner({
        kind: "error",
        message: "Please fix the highlighted fields below and try again.",
      });
      return;
    }

    // BetterAuth signUp.email will be connected here once MongoDB is configured.
    setBanner({
      kind: "success",
      message:
        "Looks great! Your details are validated and ready — account creation will be connected to BetterAuth once MongoDB is configured.",
    });
  }

  function handleGoogleSignUp() {
    setBanner({
      kind: "info",
      message:
        "Google sign-up is UI-ready. It will be wired to BetterAuth once the OAuth credentials and MongoDB are connected.",
    });
  }

  return (
    <div className="w-full">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-dark">
          Create your account
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Welcome to the table.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          A few details and you&apos;re ready to explore curated catering for your next
          gathering.
        </p>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-saffron/20 bg-saffron-tint p-3.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-dark">
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
        <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">
          <span className="font-semibold text-ink">No role selection needed.</span> New
          accounts are registered as{" "}
          <span className="font-semibold text-saffron-dark">Customer</span> by default.
          Catering Manager accounts are authorised by an Admin.
        </p>
      </div>

      {banner ? (
        <div
          ref={bannerRef}
          role={banner.kind === "success" ? "status" : "alert"}
          className={`mt-5 flex items-start gap-3 rounded-2xl border p-3.5 text-sm ${bannerStyles[banner.kind]}`}
        >
          <BannerIcon kind={banner.kind} />
          <p className="leading-relaxed">{banner.message}</p>
        </div>
      ) : null}

      <div className="mt-6 space-y-5">
        <button
          type="button"
          onClick={handleGoogleSignUp}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-saffron/40 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          <GoogleIcon />
          Sign up with Google
        </button>

        <div className="flex items-center gap-4">
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            or sign up with email
          </span>
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Full name */}
          <div>
            <label htmlFor="fullName" className="text-sm font-semibold text-ink">
              Full Name
            </label>
            <div className="relative mt-2">
              <UserRound
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="e.g. Ayesha Rahman"
                value={values.fullName}
                onChange={(event) => updateField("fullName", event.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={`${controlBase} pl-11 pr-4 ${controlState(Boolean(errors.fullName))}`}
              />
            </div>
            {errors.fullName ? (
              <p
                id="fullName-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.fullName}
              </p>
            ) : null}
          </div>

          {/* Profile photo URL */}
          <div>
            <label htmlFor="photoUrl" className="text-sm font-semibold text-ink">
              Profile Photo URL{" "}
              <span className="ml-1 text-xs font-normal text-ink-muted">(optional)</span>
            </label>
            <div className="mt-2 flex items-center gap-3">
              <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-cream-warm text-ink-muted">
                {photoPreview && !photoFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={photoPreview}
                    src={photoPreview}
                    alt="Profile photo preview"
                    className="size-full object-cover"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <ImageIcon className="size-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <input
                  id="photoUrl"
                  name="photoUrl"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com/me.jpg"
                  value={values.photoUrl}
                  onChange={(event) => updateField("photoUrl", event.target.value)}
                  aria-invalid={Boolean(errors.photoUrl)}
                  aria-describedby={errors.photoUrl ? "photoUrl-error" : "photoUrl-hint"}
                  className={`${controlBase} px-4 ${controlState(Boolean(errors.photoUrl))}`}
                />
              </div>
            </div>
            {errors.photoUrl ? (
              <p
                id="photoUrl-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.photoUrl}
              </p>
            ) : photoPreview && photoFailed ? (
              <p id="photoUrl-hint" className="mt-1.5 text-xs text-ink-muted">
                That image couldn&apos;t be loaded — check the link or leave it blank.
              </p>
            ) : (
              <p id="photoUrl-hint" className="mt-1.5 text-xs text-ink-muted">
                We&apos;ll use this as your avatar. Leave blank to add one later.
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="text-sm font-semibold text-ink">
              Email
            </label>
            <div className="relative mt-2">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`${controlBase} pl-11 pr-4 ${controlState(Boolean(errors.email))}`}
              />
            </div>
            {errors.email ? (
              <p
                id="email-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.email}
              </p>
            ) : null}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="password" className="text-sm font-semibold text-ink">
                Password
              </label>
              <span
                aria-live="polite"
                className={`text-xs font-medium ${
                  allRulesPassed ? "text-emerald-700" : "text-ink-muted"
                }`}
              >
                {strengthLabel}
              </span>
            </div>
            <div className="relative mt-2">
              <Lock
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby="password-rules"
                className={`${controlBase} pl-11 pr-12 ${controlState(Boolean(errors.password))}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-ink-muted transition hover:bg-cream-warm hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {passwordRules.map((rule, index) => (
                <span
                  key={rule.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    index < passedCount ? strengthSegmentColor : "bg-line"
                  }`}
                />
              ))}
            </div>

            <ul
              id="password-rules"
              aria-label="Password requirements"
              className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5"
            >
              {passwordRules.map((rule) => {
                const passed = rule.test(values.password);
                return (
                  <li
                    key={rule.id}
                    className={`flex items-center gap-1.5 text-xs ${
                      passed ? "font-medium text-emerald-700" : "text-ink-muted"
                    }`}
                  >
                    {passed ? (
                      <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
                    ) : (
                      <X className="size-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {rule.label}
                  </li>
                );
              })}
            </ul>

            {errors.password ? (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            Create my account
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </form>

        <p className="text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-saffron-dark underline decoration-saffron/40 underline-offset-4 transition hover:text-saffron"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
