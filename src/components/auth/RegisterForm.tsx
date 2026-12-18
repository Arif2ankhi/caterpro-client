"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Mail, ShieldCheck, UserRound } from "lucide-react";
import { ProfilePhotoPicker } from "@/components/shared/ProfilePhotoPicker";
import { useToast } from "@/components/shared/ToastProvider";
import { authClient } from "@/lib/auth-client";
import {
  MIN_PASSWORD_LENGTH,
  validateRegisterForm,
  type RegisterField,
  type RegisterFieldErrors,
  type RegisterFormValues,
} from "@/lib/validators";
import { AuthAlert, type AuthAlertState } from "./AuthAlert";
import { AuthDivider } from "./AuthDivider";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { fieldBase, fieldState, labelClass } from "./field-styles";

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<RegisterFormValues>({
    fullName: "",
    email: "",
    password: "",
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [banner, setBanner] = useState<AuthAlertState | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (banner) {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [banner]);

  function updateField(field: RegisterField, value: string) {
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

    const nextErrors = validateRegisterForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const message = "Please fix the highlighted fields below and try again.";
      setBanner({ variant: "error", message });
      toast({
        variant: "error",
        title: "Registration needs your attention",
        description: message,
      });
      return;
    }

    setIsSubmitting(true);
    setBanner(null);

    try {
      const { error } = await authClient.signUp.email({
        name: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        ...(photoPreview ? { image: photoPreview } : {}),
      });

      if (error) {
        const isDuplicate = /already|exists/i.test(error.message ?? "");
        const message = isDuplicate
          ? "An account with this email already exists. Please sign in instead."
          : error.message ||
            "We couldn't create your account right now. Please try again.";
        setBanner({ variant: "error", message });
        toast({
          variant: "error",
          title: "Registration failed",
          description: message,
        });
        return;
      }

      const firstName = values.fullName.trim().split(/\s+/)[0] || "friend";
      toast({
        variant: "success",
        title: "Account created successfully!",
        description: `Welcome to CaterPro, ${firstName}! Opening your dashboard.`,
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      const message =
        "Something went wrong while creating your account. Please try again.";
      setBanner({ variant: "error", message });
      toast({
        variant: "error",
        title: "Registration failed",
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
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-saffron-accent">
            New accounts register as Customer
          </p>
          <p className="text-[0.68rem] font-medium uppercase leading-relaxed tracking-[0.05em] text-ink-soft sm:text-xs">
            No ADMIN or MANAGER selection is available. MANAGER and ADMIN accounts are
            authorized by ADMIN.
          </p>
        </div>
      </div>

      {banner ? (
        <div ref={bannerRef} className="mt-5">
          <AuthAlert variant={banner.variant} message={banner.message} />
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* Full name */}
        <div>
          <label htmlFor="fullName" className={labelClass}>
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
              className={`${fieldBase} pl-11 pr-4 ${fieldState(Boolean(errors.fullName))}`}
            />
          </div>
          {errors.fullName ? (
            <p
              id="fullName-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {errors.fullName}
            </p>
          ) : null}
        </div>

        {/* Profile photo upload */}
        <div>
          <p className={`${labelClass} mb-2`}>
            Profile Photo{" "}
            <span className="ml-1 text-xs font-normal text-ink-muted">(optional)</span>
          </p>
          <ProfilePhotoPicker
            name={values.fullName || "New member"}
            value={photoPreview}
            onChange={setPhotoPreview}
            onUploaded={(fileName) =>
              toast({
                variant: "success",
                title: "Photo uploaded",
                description: `${fileName} is ready — it will be saved with your account.`,
              })
            }
            onRemoved={() =>
              toast({
                variant: "info",
                title: "Photo removed",
                description: "You can upload a different photo anytime.",
              })
            }
            onError={(message) =>
              toast({
                variant: "error",
                title: "Photo upload failed",
                description: message,
              })
            }
            disabled={isSubmitting}
            inputId="register-photo"
            helperText="JPG, PNG, WEBP or GIF up to 5 MB. Saved for every role — Customer, Manager and Admin."
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>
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
              className={`${fieldBase} pl-11 pr-4 ${fieldState(Boolean(errors.email))}`}
            />
          </div>
          {errors.email ? (
            <p
              id="email-error"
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
          id="password"
          label="Password"
          value={values.password}
          onChange={(value) => updateField("password", value)}
          error={errors.password}
          placeholder="Create a password"
          autoComplete="new-password"
          footer={
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
               At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          }
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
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
          label="Sign up with Google"
          disabled={isSubmitting}
          onStart={() => setBanner(null)}
          onError={(message) => {
            setBanner({ variant: "error", message });
            toast({
              variant: "error",
              title: "Google sign-up failed",
              description: message,
            });
          }}
        />
        <p className="text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-saffron-accent underline decoration-saffron/40 underline-offset-4 transition hover:text-saffron"
          >
            Please Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
