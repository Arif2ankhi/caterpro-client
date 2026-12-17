"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ImageIcon, Loader2, Sparkles, X } from "lucide-react";
import {
  PACKAGE_CATEGORIES,
  createPackage,
  type Package,
  type PackageCategory,
} from "@/lib/packages";

interface CreatePackageModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (pkg: Package) => void;
}

interface FormValues {
  image: string;
  name: string;
  description: string;
  category: PackageCategory | "";
  pricePerPerson: string;
  minGuests: string;
  isMostRequested: boolean;
}

type FormErrors = Partial<Record<keyof FormValues | "form", string>>;

const initialValues: FormValues = {
  image: "",
  name: "",
  description: "",
  category: "",
  pricePerPerson: "",
  minGuests: "",
  isMostRequested: false,
};

const labelClass =
  "text-xs font-bold uppercase tracking-[0.14em] text-ink-soft";
const inputBase =
  "mt-2 h-12 w-full rounded-2xl border bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:ring-4";
const errorText = "mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600";

function inputState(invalid: boolean): string {
  return invalid
    ? "border-red-300 focus:border-red-400 focus:ring-red-100 dark:focus:ring-red-500/20"
    : "border-line focus:border-saffron focus:ring-saffron/15";
}

function isUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.image.trim()) {
    errors.image = "Package image URL is required";
  } else if (!isUrl(values.image.trim())) {
    errors.image = "Enter a valid http(s) image URL";
  }
  if (!values.name.trim()) errors.name = "Package name is required";
  if (!values.description.trim()) {
    errors.description = "Short description is required";
  }
  if (!values.category) errors.category = "Please choose a category";

  const price = Number(values.pricePerPerson);
  if (!values.pricePerPerson.trim() || !Number.isFinite(price) || price <= 0) {
    errors.pricePerPerson = "Price must be greater than 0";
  }

  const guests = Number(values.minGuests);
  if (
    !values.minGuests.trim() ||
    !Number.isFinite(guests) ||
    !Number.isInteger(guests) ||
    guests <= 0
  ) {
    errors.minGuests = "Minimum guests must be a whole number above 0";
  }

  return errors;
}

export function CreatePackageModal({
  open,
  onClose,
  onCreated,
}: CreatePackageModalProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const previewable = isUrl(values.image.trim());

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const created = await createPackage({
        image: values.image.trim(),
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category as PackageCategory,
        pricePerPerson: Number(values.pricePerPerson),
        minGuests: Number(values.minGuests),
        isMostRequested: values.isMostRequested,
      });

      setValues(initialValues);
      setErrors({});
      onCreated(created);
      onClose();
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Could not create the package. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-night/60 px-4 py-8 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-package-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-[1.75rem] border border-line bg-cream p-6 shadow-warm-lg sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
              New package
            </span>
            <h2
              id="create-package-title"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              Add a catering package
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Publish a new menu to the live Catering Packages catalogue.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close create package dialog"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink disabled:opacity-60"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="packageImage" className={labelClass}>
              Package Image URL
            </label>
            <input
              id="packageImage"
              type="url"
              inputMode="url"
              placeholder="https://images.unsplash.com/..."
              value={values.image}
              onChange={(event) => updateField("image", event.target.value)}
              aria-invalid={Boolean(errors.image)}
              aria-describedby={errors.image ? "packageImage-error" : undefined}
              className={`${inputBase} ${inputState(Boolean(errors.image))}`}
            />
            {errors.image ? (
              <p id="packageImage-error" role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.image}
              </p>
            ) : null}

            <div className="relative mt-3 h-40 overflow-hidden rounded-2xl border border-dashed border-line-strong bg-cream-warm">
              {previewable ? (
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${values.image.trim()})` }}
                  role="img"
                  aria-label="Package image preview"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted">
                  <ImageIcon className="size-6" aria-hidden="true" />
                  <p className="text-xs font-medium">
                    Paste an image URL to preview it here
                  </p>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="packageName" className={labelClass}>
              Package Name
            </label>
            <input
              id="packageName"
              type="text"
              placeholder="e.g. Royal Wedding Feast"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "packageName-error" : undefined}
              className={`${inputBase} ${inputState(Boolean(errors.name))}`}
            />
            {errors.name ? (
              <p id="packageName-error" role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="packageDescription" className={labelClass}>
              Short Description
            </label>
            <textarea
              id="packageDescription"
              rows={3}
              placeholder="A generous spread of aromatic kacchi, slow-roasted meats and seasonal sweets."
              value={values.description}
              onChange={(event) => updateField("description", event.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? "packageDescription-error" : undefined
              }
              className={`mt-2 w-full rounded-2xl border bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:ring-4 ${inputState(
                Boolean(errors.description)
              )}`}
            />
            {errors.description ? (
              <p id="packageDescription-error" role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.description}
              </p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="packageCategory" className={labelClass}>
                Catering Category
              </label>
              <select
                id="packageCategory"
                value={values.category}
                onChange={(event) =>
                  updateField("category", event.target.value as PackageCategory | "")
                }
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "packageCategory-error" : undefined}
                className={`${inputBase} ${inputState(Boolean(errors.category))}`}
              >
                <option value="">Select a category</option>
                {PACKAGE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category ? (
                <p id="packageCategory-error" role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {errors.category}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="packagePrice" className={labelClass}>
                Price per Person (BDT)
              </label>
              <input
                id="packagePrice"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="2450"
                value={values.pricePerPerson}
                onChange={(event) => updateField("pricePerPerson", event.target.value)}
                aria-invalid={Boolean(errors.pricePerPerson)}
                aria-describedby={
                  errors.pricePerPerson ? "packagePrice-error" : undefined
                }
                className={`${inputBase} ${inputState(Boolean(errors.pricePerPerson))}`}
              />
              {errors.pricePerPerson ? (
                <p id="packagePrice-error" role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {errors.pricePerPerson}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="packageMinGuests" className={labelClass}>
              Minimum Guest Requirement
            </label>
            <input
              id="packageMinGuests"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder="100"
              value={values.minGuests}
              onChange={(event) => updateField("minGuests", event.target.value)}
              aria-invalid={Boolean(errors.minGuests)}
              aria-describedby={
                errors.minGuests ? "packageMinGuests-error" : undefined
              }
              className={`${inputBase} ${inputState(Boolean(errors.minGuests))}`}
            />
            {errors.minGuests ? (
              <p id="packageMinGuests-error" role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errors.minGuests}
              </p>
            ) : null}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-saffron/40">
            <input
              type="checkbox"
              checked={values.isMostRequested}
              onChange={(event) =>
                updateField("isMostRequested", event.target.checked)
              }
              className="mt-0.5 size-4 rounded border-line text-saffron accent-[#d97706]"
            />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <Sparkles className="size-4 text-saffron-accent" aria-hidden="true" />
                Mark as &ldquo;Most requested&rdquo;
              </span>
              <span className="mt-0.5 block text-xs text-ink-soft">
                Adds an amber badge to this package card.
              </span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center rounded-2xl border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/40 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-saffron px-6 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Creating package...
                </>
              ) : (
                "Create Package"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
