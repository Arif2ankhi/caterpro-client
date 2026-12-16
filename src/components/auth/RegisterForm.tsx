"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Image as ImageIcon,
  Mail,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { AuthAlert, type AuthAlertState } from "./AuthAlert";
import { AuthDivider } from "./AuthDivider";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { fieldBase, fieldState, labelClass } from "./field-styles";
import {
  isValidHttpUrl,
  passwordRules,
  validateRegisterForm,
  type RegisterField,
  type RegisterFieldErrors,
  type RegisterFormValues,
} from "@/lib/validators";

type PhotoMode = "url" | "upload";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>({
    fullName: "",
    photoUrl: "",
    email: "",
    password: "",
  });
  const [photoMode, setPhotoMode] = useState<PhotoMode>("url");
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [banner, setBanner] = useState<AuthAlertState | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (banner) {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [banner]);

  const urlPreview = useMemo(() => {
    const raw = values.photoUrl.trim();
    if (!raw || !isValidHttpUrl(raw)) return null;
    return raw;
  }, [values.photoUrl]);

  const activePreview = photoMode === "upload" ? uploadPreview : urlPreview;
  const photoError = photoMode === "upload" ? uploadError : (errors.photoUrl ?? null);
  const photoErrorId = photoMode === "upload" ? "photoUpload-error" : "photoUrl-error";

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

  function switchPhotoMode(mode: PhotoMode) {
    if (mode === photoMode) return;
    setPhotoMode(mode);
    setPhotoFailed(false);
    setUploadError(null);
    setBanner(null);
    setErrors((previous) => {
      if (!("photoUrl" in previous)) return previous;
      const next = { ...previous };
      delete next.photoUrl;
      return next;
    });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setUploadPreview(null);
      setUploadFileName(null);
      setUploadError("Please choose an image file (PNG, JPG, WEBP or GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadPreview(null);
      setUploadFileName(null);
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadPreview(reader.result);
        setUploadFileName(file.name);
        setUploadError(null);
        setPhotoFailed(false);
        setBanner(null);
      }
    };
    reader.onerror = () => {
      setUploadError("We couldn't read that image. Please try another file.");
    };
    reader.readAsDataURL(file);
  }

  function removeUpload() {
    setUploadPreview(null);
    setUploadFileName(null);
    setUploadError(null);
    setPhotoFailed(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateRegisterForm(
      photoMode === "url" ? values : { ...values, photoUrl: "" }
    );
    setErrors(nextErrors);

    const hasUploadError = photoMode === "upload" && Boolean(uploadError);
    if (Object.keys(nextErrors).length > 0 || hasUploadError) {
      setBanner({
        variant: "error",
        message: "Please fix the highlighted fields below and try again.",
      });
      return;
    }

    // Wire this up tomorrow:
    // await authClient.signUp.email({ name, email, password, image: activePreview ?? undefined })
    setBanner({
      variant: "success",
      message:
        "Looks great! Your details are validated and ready — account creation will be connected to BetterAuth once MongoDB is configured.",
    });
  }

  function handleGoogleSignUp() {
    setBanner({
      variant: "info",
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
        <div className="space-y-1">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-saffron-dark">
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
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {errors.fullName}
            </p>
          ) : null}
        </div>

        {/* Profile photo: URL or upload */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={photoMode === "url" ? "photoUrl" : "photoUpload"}
              className={labelClass}
            >
              Profile Photo{" "}
              <span className="ml-1 text-xs font-normal text-ink-muted">(optional)</span>
            </label>
            <div
              role="group"
              aria-label="Profile photo source"
              className="inline-flex rounded-full border border-line bg-cream p-1"
            >
              <button
                type="button"
                onClick={() => switchPhotoMode("url")}
                aria-pressed={photoMode === "url"}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  photoMode === "url"
                    ? "bg-white text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Image URL
              </button>
              <button
                type="button"
                onClick={() => switchPhotoMode("upload")}
                aria-pressed={photoMode === "upload"}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  photoMode === "upload"
                    ? "bg-white text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Upload Image
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-3">
            <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-cream-warm text-ink-muted">
              {activePreview && !photoFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activePreview}
                  alt="Profile photo preview"
                  className="size-full object-cover"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <ImageIcon className="size-5" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {photoMode === "url" ? (
                <input
                  id="photoUrl"
                  name="photoUrl"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com/me.jpg"
                  value={values.photoUrl}
                  onChange={(event) => updateField("photoUrl", event.target.value)}
                  aria-invalid={Boolean(photoError)}
                  aria-describedby={photoError ? photoErrorId : "photo-hint"}
                  className={`${fieldBase} px-4 ${fieldState(Boolean(photoError))}`}
                />
              ) : (
                <>
                  <input
                    ref={fileInputRef}
                    id="photoUpload"
                    name="photoUpload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`inline-flex h-12 items-center gap-2 rounded-2xl border border-dashed px-4 text-sm font-medium transition ${
                        uploadError
                          ? "border-red-300 bg-red-50/40 text-red-700"
                          : "border-line-strong bg-cream/60 text-ink-soft hover:border-saffron hover:text-saffron-dark"
                      }`}
                    >
                      <Upload className="size-4" aria-hidden="true" />
                      {uploadFileName ? "Change image" : "Choose image"}
                    </button>
                    {uploadFileName ? (
                      <button
                        type="button"
                        onClick={removeUpload}
                        className="text-xs font-medium text-ink-muted underline underline-offset-4 transition hover:text-red-600"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          </div>

          {photoError ? (
            <p
              id={photoErrorId}
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {photoError}
            </p>
          ) : photoMode === "upload" ? (
            <p id="photo-hint" className="mt-1.5 text-xs text-ink-muted">
              {uploadFileName
                ? `${uploadFileName} is ready — this preview stays on your device until sign-up is live.`
                : "PNG, JPG, WEBP or GIF up to 5 MB. Your photo stays on this device for now."}
            </p>
          ) : urlPreview && photoFailed ? (
            <p id="photo-hint" className="mt-1.5 text-xs text-ink-muted">
              That image couldn&apos;t be loaded — check the link or leave it blank.
            </p>
          ) : (
            <p id="photo-hint" className="mt-1.5 text-xs text-ink-muted">
              We&apos;ll use this as your avatar. Leave blank to add one later.
            </p>
          )}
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
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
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
          placeholder="Create a strong password"
          autoComplete="new-password"
          describedBy="password-rules"
          labelRight={
            <span
              aria-live="polite"
              className={`text-xs font-medium ${
                allRulesPassed ? "text-emerald-700" : "text-ink-muted"
              }`}
            >
              {strengthLabel}
            </span>
          }
          footer={
            <>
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
                        <Check
                          className="size-3.5 shrink-0"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      ) : (
                        <X className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {rule.label}
                    </li>
                  );
                })}
              </ul>
            </>
          }
        />

        <button
          type="submit"
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-saffron px-4 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          Create Account
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </form>

      <div className="mt-6 space-y-5">
        <AuthDivider />
        <GoogleButton label="Sign up with Google" onClick={handleGoogleSignUp} />
        <p className="text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-saffron-dark underline decoration-saffron/40 underline-offset-4 transition hover:text-saffron"
          >
            Please Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
