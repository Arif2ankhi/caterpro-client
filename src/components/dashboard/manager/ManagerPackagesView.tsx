"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  EmptyState,
  ErrorPanel,
  LoadingPanel,
  PageHeader,
  StatCard,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import { formatBDT } from "@/lib/format";
import {
  PACKAGE_CATEGORIES,
  deletePackage,
  fetchMyPackages,
  fetchPackageCategories,
  type Package as CateringPackage,
} from "@/lib/packages";
import { PackageEditorModal } from "./PackageEditorModal";

export function ManagerPackagesView() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<string[]>([...PACKAGE_CATEGORIES]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingPackage, setEditingPackage] = useState<CateringPackage | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchPackageCategories(controller.signal).then((names) => {
      if (!controller.signal.aborted) setCategories(names);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchMyPackages(controller.signal)
      .then((data) => setPackages(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load your packages right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const stats = useMemo(() => {
    const available = packages.filter((item) => item.isAvailable !== false).length;
    const menuItems = packages.reduce(
      (sum, item) => sum + (item.menuItems?.length ?? 0),
      0
    );
    return { available, hidden: packages.length - available, menuItems };
  }, [packages]);

  function openCreate() {
    setModalMode("create");
    setEditingPackage(null);
    setModalOpen(true);
  }

  function openEdit(pkg: CateringPackage) {
    setModalMode("edit");
    setEditingPackage(pkg);
    setModalOpen(true);
  }

  function handleSaved(saved: CateringPackage, mode: "create" | "edit") {
    if (mode === "create") {
      setPackages((current) => [saved, ...current]);
      toast({
        variant: "success",
        title: "Package created",
        description: `${saved.name} is now part of your catering menu.`,
      });
    } else {
      setPackages((current) =>
        current.map((item) => (item._id === saved._id ? saved : item))
      );
      toast({
        variant: "success",
        title: "Package updated",
        description: `${saved.name} has been saved.`,
      });
    }
  }

  function handleDelete(pkg: CateringPackage) {
    if (deletingId) return;
    setDeleteTarget(pkg);
  }

  async function confirmDelete() {
    const pkg = deleteTarget;
    if (!pkg || deletingId) return;
    setDeletingId(pkg._id);
    try {
      await deletePackage(pkg._id);
      setPackages((current) => current.filter((item) => item._id !== pkg._id));
      toast({
        variant: "success",
        title: "Package removed",
        description: `${pkg.name} was soft-deleted. Past bookings remain intact.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not delete package",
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
        eyebrow="Manage Packages"
        title={
          <>
            Your catering packages, <span className="italic text-saffron">under your roof.</span>
          </>
        }
        subtitle="Create and refine your menus, toggle availability and manage embedded dishes. Deleting a package is always a soft delete so booking history stays intact."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Package
          </button>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading your packages…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              label="Total Packages"
              value={packages.length}
              hint="Non-deleted packages you own"
              icon={Package}
              tone="amber"
            />
            <StatCard
              label="Available"
              value={stats.available}
              hint="Visible and bookable"
              icon={Eye}
              tone="emerald"
            />
            <StatCard
              label="Hidden"
              value={stats.hidden}
              hint="Saved but not bookable"
              icon={EyeOff}
              tone="stone"
            />
            <StatCard
              label="Menu Items"
              value={stats.menuItems}
              hint="Embedded dishes across packages"
              icon={UtensilsCrossed}
              tone="sky"
            />
          </div>

          {packages.length === 0 ? (
            <EmptyState
              icon={Package}
              title="You haven't created a package yet"
              description="Publish your first catering package with per-person pricing, minimum guests and embedded menu items so customers can start booking."
              action={
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Create Your First Package
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {packages.map((pkg) => {
                const available = pkg.isAvailable !== false;
                const isDeleting = deletingId === pkg._id;
                return (
                  <article
                    key={pkg._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-saffron/30 hover:shadow-warm"
                  >
                    <div className="relative h-44 overflow-hidden bg-cream-warm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/45 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-white/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur">
                        {pkg.category}
                      </span>
                      <span
                        className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${
                          available
                            ? "bg-emerald-500 text-white"
                            : "bg-stone-700 text-white"
                        }`}
                      >
                        {available ? (
                          <Eye className="size-3" aria-hidden="true" />
                        ) : (
                          <EyeOff className="size-3" aria-hidden="true" />
                        )}
                        {available ? "Available" : "Hidden"}
                      </span>
                      {pkg.isMostRequested ? (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-saffron px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-white">
                          <Sparkles className="size-3" aria-hidden="true" />
                          Most requested
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                        {pkg.name}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                        {pkg.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/80 pt-4">
                        <div>
                          <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                            Per person
                          </p>
                          <p className="mt-0.5 font-display text-lg font-semibold text-ink">
                            {formatBDT(pkg.pricePerPerson)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 text-xs text-ink-soft">
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                            Min. {pkg.minGuests} guests
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UtensilsCrossed className="size-3.5 text-saffron-accent" aria-hidden="true" />
                            {pkg.menuItems?.length ?? 0} dishes
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/80 pt-4">
                        <Link
                          href={`/packages/${pkg._id}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink-soft transition hover:border-saffron/40 hover:text-ink"
                        >
                          <CheckCircle2 className="size-3.5 text-saffron-accent" aria-hidden="true" />
                          Preview
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(pkg)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(pkg)}
                          disabled={isDeleting}
                          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                        >
                          {isDeleting ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <PackageEditorModal
        open={modalOpen}
        mode={modalMode}
        pkg={editingPackage}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Soft-Delete Package?"
        description={
          deleteTarget
            ? `Soft-delete "${deleteTarget.name}"? It will be hidden from customers, while existing bookings keep their package snapshot.`
            : ""
        }
        confirmText="Yes, Delete Package"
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
