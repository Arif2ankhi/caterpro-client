"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ImageIcon,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  PACKAGE_CATEGORIES,
  createManagedPackage,
  updatePackage,
  type Package,
  type PackageMenuItem,
} from "@/lib/packages";

interface PackageEditorModalProps {
  open: boolean;
  mode: "create" | "edit";
  pkg?: Package | null;
  categories?: string[];
  onClose: () => void;
  onSaved: (pkg: Package, mode: "create" | "edit") => void;
}

interface MenuDraft {
  name: string;
  description: string;
  category: string;
  image: string;
}

const MENU_CATEGORY_OPTIONS = [
  "Starter",
  "Main Course",
  "Dessert",
  "Beverage",
  "Side",
  "Grill",
  "Salad",
];

const labelClass = "text-xs font-bold uppercase tracking-[0.14em] text-ink-soft";
const inputBase =
  "mt-2 h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15";
const errorText = "mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600";

function isUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function toDraft(item: PackageMenuItem): MenuDraft {
  return {
    name: item.name || "",
    description: item.description || "",
    category: item.category || "Main Course",
    image: item.image || "",
  };
}

export function PackageEditorModal({
  open,
  mode,
  pkg,
  categories = [],
  onClose,
  onSaved,
}: PackageEditorModalProps) {
  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("Wedding");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuests, setMinGuests] = useState("");
  const [isMostRequested, setIsMostRequested] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [menuItems, setMenuItems] = useState<MenuDraft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setFieldErrors({});
    if (mode === "edit" && pkg) {
      setImage(pkg.image);
      setName(pkg.name);
      setDescription(pkg.description);
      setCategory(pkg.category || "Wedding");
      setPricePerPerson(String(pkg.pricePerPerson));
      setMinGuests(String(pkg.minGuests));
      setIsMostRequested(Boolean(pkg.isMostRequested));
      setIsAvailable(pkg.isAvailable !== false);
      setAdditionalInfo(pkg.additionalInfo || "");
      setMenuItems((pkg.menuItems || []).map(toDraft));
    } else {
      setImage("");
      setName("");
      setDescription("");
      setCategory("Wedding");
      setPricePerPerson("");
      setMinGuests("");
      setIsMostRequested(false);
      setIsAvailable(true);
      setAdditionalInfo("");
      setMenuItems([]);
    }
  }, [open, mode, pkg]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const mergedCategories = [...categories, ...PACKAGE_CATEGORIES];
  const categoryOptions = Array.from(
    new Set([
      ...(category && !mergedCategories.includes(category) ? [category] : []),
      ...mergedCategories,
    ])
  );

  function updateMenuItem(index: number, field: keyof MenuDraft, value: string) {
    setMenuItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
    setFieldErrors((current) => {
      if (!current.menuItems) return current;
      const next = { ...current };
      delete next.menuItems;
      return next;
    });
  }

  function addMenuItem() {
    setMenuItems((current) => [
      ...current,
      { name: "", description: "", category: "Main Course", image: "" },
    ]);
  }

  function removeMenuItem(index: number) {
    setMenuItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!image.trim()) next.image = "Package image URL is required";
    else if (!isUrl(image.trim())) next.image = "Enter a valid http(s) image URL";
    if (!name.trim()) next.name = "Package name is required";
    if (!description.trim()) next.description = "Short description is required";

    const price = Number(pricePerPerson);
    if (!pricePerPerson.trim() || !Number.isFinite(price) || price <= 0) {
      next.pricePerPerson = "Price must be greater than 0";
    }
    const guests = Number(minGuests);
    if (
      !minGuests.trim() ||
      !Number.isFinite(guests) ||
      !Number.isInteger(guests) ||
      guests <= 0
    ) {
      next.minGuests = "Minimum guests must be a whole number above 0";
    }

    const nonEmptyItems = menuItems.filter(
      (item) =>
        item.name.trim() ||
        item.description.trim() ||
        item.image.trim()
    );
    for (const item of nonEmptyItems) {
      if (!item.name.trim()) {
        next.menuItems = "Every menu item needs a dish name";
        break;
      }
      if (item.image.trim() && !isUrl(item.image.trim())) {
        next.menuItems = `"${item.name.trim()}" has an invalid image URL`;
        break;
      }
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    const cleanedMenu: PackageMenuItem[] = menuItems
      .filter(
        (item) =>
          item.name.trim() ||
          item.description.trim() ||
          item.image.trim()
      )
      .map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        category: item.category,
        ...(item.image.trim() ? { image: item.image.trim() } : {}),
      }));

    const payload = {
      image: image.trim(),
      name: name.trim(),
      description: description.trim(),
      category,
      pricePerPerson: Number(pricePerPerson),
      minGuests: Number(minGuests),
      isMostRequested,
      isAvailable,
      menuItems: cleanedMenu,
      additionalInfo: additionalInfo.trim(),
    };

    setIsSubmitting(true);
    setError(null);
    try {
      const saved =
        mode === "edit" && pkg
          ? await updatePackage(pkg._id, payload)
          : await createManagedPackage(payload);
      onSaved(saved, mode);
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : `Could not ${mode === "edit" ? "update" : "create"} the package. Please try again.`
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const previewable = isUrl(image.trim());

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-night/60 px-4 py-8 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-editor-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-3xl rounded-[1.75rem] border border-line bg-cream p-6 shadow-warm-lg sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
              {mode === "edit" ? "Edit package" : "New package"}
            </span>
            <h2
              id="package-editor-title"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              {mode === "edit" ? `Edit ${pkg?.name || "package"}` : "Create a catering package"}
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Package details, pricing and embedded menu items are saved together.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close package editor"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink disabled:opacity-60"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="editorPackageImage" className={labelClass}>
              Package Image URL
            </label>
            <input
              id="editorPackageImage"
              type="url"
              inputMode="url"
              placeholder="https://images.unsplash.com/..."
              value={image}
              onChange={(event) => setImage(event.target.value)}
              className={`${inputBase} ${fieldErrors.image ? "border-red-300" : ""}`}
            />
            {fieldErrors.image ? (
              <p role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {fieldErrors.image}
              </p>
            ) : null}
            <div className="relative mt-3 h-36 overflow-hidden rounded-2xl border border-dashed border-line-strong bg-cream-warm">
              {previewable ? (
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${image.trim()})` }}
                  role="img"
                  aria-label="Package image preview"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted">
                  <ImageIcon className="size-5" aria-hidden="true" />
                  <p className="text-xs font-medium">Paste an image URL to preview it</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="editorPackageName" className={labelClass}>
              Package Name
            </label>
            <input
              id="editorPackageName"
              type="text"
              placeholder="e.g. Royal Wedding Feast"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={`${inputBase} ${fieldErrors.name ? "border-red-300" : ""}`}
            />
            {fieldErrors.name ? (
              <p role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="editorPackageDescription" className={labelClass}>
              Short Description
            </label>
            <textarea
              id="editorPackageDescription"
              rows={3}
              placeholder="A generous spread of aromatic kacchi, slow-roasted meats and seasonal sweets."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={`mt-2 w-full rounded-2xl border bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15 ${
                fieldErrors.description ? "border-red-300" : "border-line"
              }`}
            />
            {fieldErrors.description ? (
              <p role="alert" className={errorText}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {fieldErrors.description}
              </p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="editorPackageCategory" className={labelClass}>
                Catering Category
              </label>
              <select
                id="editorPackageCategory"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputBase}
              >
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="editorPackagePrice" className={labelClass}>
                Price per Person (BDT)
              </label>
              <input
                id="editorPackagePrice"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="2450"
                value={pricePerPerson}
                onChange={(event) => setPricePerPerson(event.target.value)}
                className={`${inputBase} ${fieldErrors.pricePerPerson ? "border-red-300" : ""}`}
              />
              {fieldErrors.pricePerPerson ? (
                <p role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.pricePerPerson}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="editorPackageMinGuests" className={labelClass}>
                Minimum Guest Requirement
              </label>
              <input
                id="editorPackageMinGuests"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="100"
                value={minGuests}
                onChange={(event) => setMinGuests(event.target.value)}
                className={`${inputBase} ${fieldErrors.minGuests ? "border-red-300" : ""}`}
              />
              {fieldErrors.minGuests ? (
                <p role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.minGuests}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="editorPackageAdditional" className={labelClass}>
                Additional Info <span className="font-medium normal-case text-ink-muted">(optional)</span>
              </label>
              <input
                id="editorPackageAdditional"
                type="text"
                placeholder="e.g. Free delivery inside Dhaka city"
                value={additionalInfo}
                onChange={(event) => setAdditionalInfo(event.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-saffron/40">
              <input
                type="checkbox"
                checked={isMostRequested}
                onChange={(event) => setIsMostRequested(event.target.checked)}
                className="mt-0.5 size-4 rounded border-line accent-[#d97706]"
              />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Sparkles className="size-4 text-saffron-accent" aria-hidden="true" />
                  Most requested
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">
                  Adds an amber badge on the package card.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-saffron/40">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(event) => setIsAvailable(event.target.checked)}
                className="mt-0.5 size-4 rounded border-line accent-[#d97706]"
              />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <UtensilsCrossed className="size-4 text-saffron-accent" aria-hidden="true" />
                  Available for booking
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">
                  Hidden packages stay saved but are not publicly bookable.
                </span>
              </span>
            </label>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">Embedded Menu Items</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Add dishes directly to this package — no separate menu page needed.
                </p>
              </div>
              <button
                type="button"
                onClick={addMenuItem}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-saffron/30 bg-saffron-tint px-3.5 text-xs font-semibold text-saffron-accent transition hover:border-saffron/60"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add Menu Item
              </button>
            </div>

            {fieldErrors.menuItems ? (
              <p role="alert" className={`${errorText} mt-3`}>
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {fieldErrors.menuItems}
              </p>
            ) : null}

            {menuItems.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-line-strong bg-cream/40 px-4 py-6 text-center">
                <p className="text-sm font-medium text-ink-soft">No menu items yet</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Add dishes so customers can preview what is included.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {menuItems.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-line bg-cream/50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
                        Dish {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeMenuItem(index)}
                        aria-label={`Remove dish ${index + 1}`}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-2.5 py-1 text-[0.65rem] font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`menu-name-${index}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                          Dish Name
                        </label>
                        <input
                          id={`menu-name-${index}`}
                          type="text"
                          placeholder="e.g. Chicken Biryani"
                          value={item.name}
                          onChange={(event) => updateMenuItem(index, "name", event.target.value)}
                          className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                        />
                      </div>
                      <div>
                        <label htmlFor={`menu-category-${index}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                          Course
                        </label>
                        <select
                          id={`menu-category-${index}`}
                          value={item.category}
                          onChange={(event) =>
                            updateMenuItem(index, "category", event.target.value)
                          }
                          className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                        >
                          {[...new Set([item.category, ...MENU_CATEGORY_OPTIONS])].map(
                            (option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`menu-description-${index}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                          Description
                        </label>
                        <input
                          id={`menu-description-${index}`}
                          type="text"
                          placeholder="Aromatic basmati rice with slow-cooked chicken and spices"
                          value={item.description}
                          onChange={(event) =>
                            updateMenuItem(index, "description", event.target.value)
                          }
                          className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`menu-image-${index}`} className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                          Dish Image URL <span className="font-medium normal-case">(optional)</span>
                        </label>
                        <input
                          id={`menu-image-${index}`}
                          type="url"
                          placeholder="https://..."
                          value={item.image}
                          onChange={(event) => updateMenuItem(index, "image", event.target.value)}
                          className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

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
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-saffron px-6 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  {mode === "edit" ? "Saving changes…" : "Creating package…"}
                </>
              ) : mode === "edit" ? (
                "Save Changes"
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
