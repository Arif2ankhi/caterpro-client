"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  Package,
  Search,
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
  SectionCard,
  StatCard,
  TableWrap,
  Td,
  Th,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import { fetchAdminPackages, type AdminPackage } from "@/lib/admin";
import { formatBDT } from "@/lib/format";
import { deletePackage, updatePackage } from "@/lib/packages";

type StatusFilter = "All" | "Available" | "Hidden" | "Deleted";

export function AdminPackagesView() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"toggle" | "delete" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPackage | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAdminPackages(controller.signal)
      .then((data) => setPackages(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load packages right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const stats = useMemo(() => {
    const nonDeleted = packages.filter((pkg) => !pkg.isDeleted);
    const available = nonDeleted.filter((pkg) => pkg.isAvailable !== false).length;
    return {
      total: nonDeleted.length,
      available,
      hidden: nonDeleted.length - available,
      deleted: packages.length - nonDeleted.length,
    };
  }, [packages]);

  const filteredPackages = useMemo(() => {
    const term = search.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (statusFilter === "Available" && (pkg.isDeleted || pkg.isAvailable === false)) {
        return false;
      }
      if (statusFilter === "Hidden" && (pkg.isDeleted || pkg.isAvailable !== false)) {
        return false;
      }
      if (statusFilter === "Deleted" && !pkg.isDeleted) return false;
      if (!term) return true;
      return (
        pkg.name.toLowerCase().includes(term) ||
        pkg.category.toLowerCase().includes(term) ||
        (pkg.managerName || "").toLowerCase().includes(term) ||
        (pkg.managerBusinessName || "").toLowerCase().includes(term)
      );
    });
  }, [packages, search, statusFilter]);

  async function toggleAvailability(pkg: AdminPackage) {
    if (busyId || pkg.isDeleted) return;
    const nextAvailable = pkg.isAvailable === false;
    setBusyId(pkg._id);
    setBusyAction("toggle");
    try {
      const updated = await updatePackage(pkg._id, { isAvailable: nextAvailable });
      setPackages((current) =>
        current.map((item) =>
          item._id === pkg._id
            ? { ...item, isAvailable: updated.isAvailable, updatedAt: updated.updatedAt }
            : item
        )
      );
      toast({
        variant: "success",
        title: nextAvailable ? "Package made available" : "Package hidden",
        description: nextAvailable
          ? `${pkg.name} is now bookable by customers.`
          : `${pkg.name} is hidden from public listings.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not update package",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
      setBusyAction(null);
    }
  }

  function handleDelete(pkg: AdminPackage) {
    if (busyId || pkg.isDeleted) return;
    setDeleteTarget(pkg);
  }

  async function confirmDelete() {
    const pkg = deleteTarget;
    if (!pkg || busyId) return;
    setBusyId(pkg._id);
    setBusyAction("delete");
    try {
      await deletePackage(pkg._id);
      setPackages((current) =>
        current.map((item) =>
          item._id === pkg._id ? { ...item, isDeleted: true } : item
        )
      );
      toast({
        variant: "success",
        title: "Package soft-deleted",
        description: `${pkg.name} is hidden. Booking history remains intact.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not delete package",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
      setBusyAction(null);
      setDeleteTarget(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage Packages"
        title={
          <>
            Every menu on the platform,{" "}
            <span className="italic text-saffron">under your review.</span>
          </>
        }
        subtitle="Audit packages across all managers, hide or restore availability and soft-delete listings. Deleted packages remain archived for booking history but disappear from customers."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading packages…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Active Packages"
              value={stats.total}
              hint="Non-deleted listings across managers"
              icon={Package}
              tone="amber"
            />
            <StatCard
              label="Available"
              value={stats.available}
              hint="Visible and bookable by customers"
              icon={Eye}
              tone="emerald"
            />
            <StatCard
              label="Hidden"
              value={stats.hidden}
              hint="Saved but not publicly bookable"
              icon={EyeOff}
              tone="stone"
            />
            <StatCard
              label="Soft-Deleted"
              value={stats.deleted}
              hint="Archived for booking history"
              icon={Trash2}
              tone="rose"
            />
          </div>

          <SectionCard
            title="All Packages"
            description="Platform-wide package directory with manager attribution."
            action={
              <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                {filteredPackages.length} of {packages.length}
              </span>
            }
          >
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search packages"
                  placeholder="Search package, category or manager…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["All", "Available", "Hidden", "Deleted"] as const).map((filter) => {
                  const active = statusFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      aria-pressed={active}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                          : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredPackages.length === 0 ? (
              <EmptyState
                icon={Package}
                title={
                  packages.length === 0
                    ? "No packages on the platform yet"
                    : "No packages match your filters"
                }
                description={
                  packages.length === 0
                    ? "Once managers publish their menus, every package will be listed here for review."
                    : "Try a different search term or availability filter."
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Package</Th>
                    <Th>Manager</Th>
                    <Th>Price / Person</Th>
                    <Th>Menu</Th>
                    <Th>Visibility</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.map((pkg) => {
                    const available = pkg.isAvailable !== false;
                    const isBusy = busyId === pkg._id;
                    return (
                      <tr key={pkg._id}>
                        <Td>
                          <div className="flex items-center gap-3">
                            {pkg.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={pkg.image}
                                alt={pkg.name}
                                className={`size-11 shrink-0 rounded-xl object-cover ${
                                  pkg.isDeleted ? "opacity-50 grayscale" : ""
                                }`}
                              />
                            ) : (
                              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                                <UtensilsCrossed className="size-4" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 font-semibold text-ink">
                                {pkg.name}
                                {pkg.isMostRequested ? (
                                  <Sparkles
                                    className="size-3.5 text-saffron-accent"
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                                <span>{pkg.category}</span>
                                <span className="inline-flex items-center gap-1">
                                  <Users className="size-3" aria-hidden="true" />
                                  min. {pkg.minGuests}
                                </span>
                              </p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <p className="font-medium text-ink">
                            {pkg.managerBusinessName || pkg.managerName || "CaterPro"}
                          </p>
                          {pkg.managerName && pkg.managerBusinessName ? (
                            <p className="text-xs text-ink-muted">{pkg.managerName}</p>
                          ) : null}
                        </Td>
                        <Td className="whitespace-nowrap font-semibold text-ink">
                          {formatBDT(pkg.pricePerPerson)}
                        </Td>
                        <Td className="text-ink-soft">
                          {pkg.menuItems?.length ?? 0} dish
                          {(pkg.menuItems?.length ?? 0) === 1 ? "" : "es"}
                        </Td>
                        <Td>
                          {pkg.isDeleted ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
                              <Trash2 className="size-3" aria-hidden="true" />
                              Deleted
                            </span>
                          ) : available ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                              <Eye className="size-3" aria-hidden="true" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-stone-700 dark:border-stone-500/30 dark:bg-stone-500/10 dark:text-stone-300">
                              <EyeOff className="size-3" aria-hidden="true" />
                              Hidden
                            </span>
                          )}
                        </Td>
                        <Td>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {pkg.isDeleted ? (
                              <span className="text-xs font-medium text-ink-muted">
                                Archived — read only
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => toggleAvailability(pkg)}
                                  disabled={Boolean(busyId)}
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {isBusy && busyAction === "toggle" ? (
                                    <Loader2
                                      className="size-3.5 animate-spin"
                                      aria-hidden="true"
                                    />
                                  ) : available ? (
                                    <EyeOff className="size-3.5" aria-hidden="true" />
                                  ) : (
                                    <Eye className="size-3.5" aria-hidden="true" />
                                  )}
                                  {available ? "Hide" : "Make Available"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(pkg)}
                                  disabled={Boolean(busyId)}
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                                >
                                  {isBusy && busyAction === "delete" ? (
                                    <Loader2
                                      className="size-3.5 animate-spin"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Trash2 className="size-3.5" aria-hidden="true" />
                                  )}
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Soft-Delete Package?"
        description={
          deleteTarget
            ? `Soft-delete "${deleteTarget.name}"? The package will be hidden from customers while existing bookings keep their package snapshot.`
            : ""
        }
        confirmText="Yes, Delete Package"
        cancelText="Cancel"
        variant="danger"
        loading={Boolean(busyId) && busyAction === "delete"}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!busyId) setDeleteTarget(null);
        }}
      />
    </>
  );
}
