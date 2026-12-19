"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Save,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import {
  EmptyState,
  ErrorPanel,
  LoadingPanel,
  PageHeader,
  SectionCard,
  StatCard,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import {
  createCategory,
  deleteCategory,
  fetchAllCategories,
  updateCategory,
  type CategoryRecord,
} from "@/lib/categories";

const labelClass = "text-xs font-bold uppercase tracking-[0.14em] text-ink-soft";
const inputBase =
  "mt-2 h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15";

function isUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function AdminCategoriesView() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAllCategories(controller.signal)
      .then((data) => setCategories(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load categories right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
    setFieldErrors({});
    setFormError(null);
  }

  function startEdit(category: CategoryRecord) {
    setEditingId(category._id);
    setName(category.name);
    setDescription(category.description);
    setImage(category.image);
    setFieldErrors({});
    setFormError(null);
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Category name is required";
    if (!description.trim()) next.description = "Description is required";
    if (!image.trim()) next.image = "Image URL is required";
    else if (!isUrl(image.trim())) next.image = "Enter a valid http(s) image URL";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !validate()) return;
    setFormError(null);
    setIsSaving(true);
    const payload = {
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
    };
    try {
      if (editingId) {
        const updated = await updateCategory(editingId, payload);
        setCategories((current) =>
          current.map((item) => (item._id === updated._id ? updated : item))
        );
        toast({
          variant: "success",
          title: "Category updated",
          description: `"${updated.name}" has been saved.`,
        });
      } else {
        const created = await createCategory(payload);
        setCategories((current) => [created, ...current]);
        toast({
          variant: "success",
          title: "Category created",
          description: `"${created.name}" is now available for menus.`,
        });
      }
      resetForm();
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not save the category. Please try again.";
      setFormError(message);
      toast({ variant: "error", title: "Save failed", description: message });
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete(category: CategoryRecord) {
    if (deletingId) return;
    setDeleteTarget(category);
  }

  async function confirmDelete() {
    const category = deleteTarget;
    if (!category || deletingId) return;
    setDeletingId(category._id);
    try {
      await deleteCategory(category._id);
      setCategories((current) =>
        current.filter((item) => item._id !== category._id)
      );
      if (editingId === category._id) resetForm();
      toast({
        variant: "success",
        title: "Category deleted",
        description: `"${category.name}" was removed.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not delete category",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage Categories"
        title={
          <>
            Shape the collections <span className="italic text-saffron">customers browse.</span>
          </>
        }
        subtitle="Create, edit and remove the catering categories showcased across CaterPro. Category names, descriptions and images are managed here."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading categories…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <StatCard
              label="Total Categories"
              value={categories.length}
              hint="Live collections on the platform"
              icon={Tags}
              tone="amber"
            />
            <StatCard
              label="With Images"
              value={categories.filter((item) => Boolean(item.image)).length}
              hint="Category cards with artwork"
              icon={ImageIcon}
              tone="sky"
            />
            <StatCard
              label="Newest Category"
              value={categories[0]?.name || "—"}
              hint="Most recently created collection"
              icon={Plus}
              tone="emerald"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1.35fr]">
            <SectionCard
              title={editingId ? "Edit Category" : "Add Category"}
              description={
                editingId
                  ? "Update this category's name, tagline or cover image."
                  : "Create a new collection for catering menus and landing pages."
              }
              action={
                editingId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-saffron/40 hover:text-ink"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    Cancel edit
                  </button>
                ) : undefined
              }
            >
              {formError ? (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>{formError}</p>
                </div>
              ) : null}
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="categoryName" className={labelClass}>
                    Category Name
                  </label>
                  <input
                    id="categoryName"
                    type="text"
                    placeholder="e.g. Wedding"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={`${inputBase} ${fieldErrors.name ? "border-red-300" : ""}`}
                  />
                  {fieldErrors.name ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="categoryDescription" className={labelClass}>
                    Description / Tagline
                  </label>
                  <textarea
                    id="categoryDescription"
                    rows={3}
                    placeholder="A short tagline shown on category cards…"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className={`mt-2 w-full rounded-2xl border bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15 ${
                      fieldErrors.description ? "border-red-300" : "border-line"
                    }`}
                  />
                  {fieldErrors.description ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                      {fieldErrors.description}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="categoryImage" className={labelClass}>
                    Image URL
                  </label>
                  <input
                    id="categoryImage"
                    type="url"
                    inputMode="url"
                    placeholder="https://images.unsplash.com/…"
                    value={image}
                    onChange={(event) => setImage(event.target.value)}
                    className={`${inputBase} ${fieldErrors.image ? "border-red-300" : ""}`}
                  />
                  {fieldErrors.image ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                      {fieldErrors.image}
                    </p>
                  ) : null}
                  <div className="relative mt-3 h-32 overflow-hidden rounded-2xl border border-dashed border-line-strong bg-cream-warm">
                    {isUrl(image.trim()) ? (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${image.trim()})` }}
                        role="img"
                        aria-label="Category image preview"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1.5 text-ink-muted">
                        <ImageIcon className="size-5" aria-hidden="true" />
                        <p className="text-xs font-medium">Image preview appears here</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2.5">
                  {editingId ? (
                    <button
                      type="button"
                      onClick={resetForm}
                      disabled={isSaving}
                      className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/40 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Saving…
                      </>
                    ) : editingId ? (
                      <>
                        <Save className="size-4" aria-hidden="true" />
                        Save Changes
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" aria-hidden="true" />
                        Create Category
                      </>
                    )}
                  </button>
                </div>
              </form>
            </SectionCard>

            <SectionCard
              title="Existing Categories"
              description="Edit or remove categories. Deleted categories disappear from public collections."
              action={
                <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                  {categories.length} total
                </span>
              }
            >
              {categories.length === 0 ? (
                <EmptyState
                  icon={Tags}
                  title="No categories yet"
                  description="Create your first category using the form to start organizing catering collections."
                />
              ) : (
                <ul className="space-y-3">
                  {categories.map((category) => (
                    <li
                      key={category._id}
                      className="flex flex-col gap-3 rounded-2xl border border-line bg-cream/40 p-4 sm:flex-row sm:items-center"
                    >
                      {category.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-28 w-full shrink-0 rounded-xl object-cover sm:size-20"
                        />
                      ) : (
                        <span className="grid h-28 w-full shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent sm:size-20">
                          <Tags className="size-5" aria-hidden="true" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg font-semibold tracking-tight text-ink">
                          {category.name}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                          {category.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(category)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          disabled={deletingId === category._id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                        >
                          {deletingId === category._id ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          )}
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={
          deleteTarget
            ? `Delete the "${deleteTarget.name}" category? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Category"
        cancelText="Cancel"
        variant="danger"
        loading={Boolean(deletingId)}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletingId) setDeleteTarget(null);
        }}
      />
    </>
  );
}
