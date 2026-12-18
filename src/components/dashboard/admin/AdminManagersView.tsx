"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Package,
  Search,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import {
  UserStatusBadge,
} from "@/components/dashboard/StatusBadges";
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
import { useToast } from "@/components/shared/ToastProvider";
import {
  fetchAdminManagers,
  updateUserStatus,
  type AdminManager,
} from "@/lib/admin";
import { formatBDT, formatNumber } from "@/lib/format";

export function AdminManagersView() {
  const { toast } = useToast();
  const [managers, setManagers] = useState<AdminManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAdminManagers(controller.signal)
      .then((data) => setManagers(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load managers right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const filteredManagers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return managers.filter((manager) => {
      const isActive = manager.status.toLowerCase() === "active";
      if (statusFilter === "Active" && !isActive) return false;
      if (statusFilter === "Inactive" && isActive) return false;
      if (!term) return true;
      return (
        manager.name.toLowerCase().includes(term) ||
        manager.email.toLowerCase().includes(term) ||
        (manager.businessInfo?.businessName || "").toLowerCase().includes(term)
      );
    });
  }, [managers, search, statusFilter]);

  const stats = useMemo(() => {
    const active = managers.filter((m) => m.status.toLowerCase() === "active").length;
    const packages = managers.reduce((sum, m) => sum + m.packageCount, 0);
    const revenue = managers.reduce((sum, m) => sum + m.totalRevenue, 0);
    return { active, packages, revenue };
  }, [managers]);

  async function toggleStatus(manager: AdminManager) {
    if (busyId) return;
    const nextStatus =
      manager.status.toLowerCase() === "active" ? "inactive" : "active";
    setBusyId(manager._id);
    try {
      const updated = await updateUserStatus(manager._id, nextStatus);
      setManagers((current) =>
        current.map((item) =>
          item._id === updated._id ? { ...item, status: updated.status } : item
        )
      );
      toast({
        variant: "success",
        title: nextStatus === "active" ? "Manager activated" : "Manager deactivated",
        description:
          nextStatus === "active"
            ? `${manager.name} can now access the manager dashboard and accept bookings.`
            : `${manager.name} is inactive and their packages are hidden from customers.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not update manager",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage Managers"
        title={
          <>
            Authorize your <span className="italic text-saffron">catering partners.</span>
          </>
        }
        subtitle="Activate managers to grant dashboard access and make their packages bookable. Deactivating a manager immediately hides their packages from customers while preserving booking history."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading managers…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Managers"
              value={managers.length}
              hint="Accounts with the Manager role"
              icon={UserCheck}
              tone="amber"
            />
            <StatCard
              label="Active Managers"
              value={stats.active}
              hint="Authorized to manage packages"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Packages Managed"
              value={formatNumber(stats.packages)}
              hint="Across every manager account"
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Manager Revenue"
              value={formatBDT(stats.revenue)}
              hint="Stripe-verified paid revenue"
              icon={Wallet}
              tone="violet"
            />
          </div>

          <SectionCard
            title="Managers"
            description="Activate or deactivate manager accounts. Only active managers can sign in to their dashboard."
            action={
              <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                {filteredManagers.length} of {managers.length}
              </span>
            }
          >
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search managers"
                  placeholder="Search name, email or business…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["All", "Active", "Inactive"] as const).map((filter) => {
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

            {filteredManagers.length === 0 ? (
              <EmptyState
                icon={Users}
                title={
                  managers.length === 0
                    ? "No managers yet"
                    : "No managers match your filters"
                }
                description={
                  managers.length === 0
                    ? "Promote a customer account to Manager from Manage Customers to authorize your first catering partner."
                    : "Try a different search term or status filter."
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Manager</Th>
                    <Th>Business</Th>
                    <Th>Packages</Th>
                    <Th>Bookings</Th>
                    <Th>Revenue</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Authorization</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManagers.map((manager) => {
                    const active = manager.status.toLowerCase() === "active";
                    const isBusy = busyId === manager._id;
                    return (
                      <tr key={manager._id}>
                        <Td>
                          <p className="font-semibold text-ink">{manager.name}</p>
                          <p className="text-xs text-ink-muted">{manager.email}</p>
                        </Td>
                        <Td>
                          <p className="flex items-center gap-1.5 font-medium text-ink">
                            <Building2
                              className="size-3.5 shrink-0 text-saffron-accent"
                              aria-hidden="true"
                            />
                            {manager.businessInfo?.businessName || "No business name"}
                          </p>
                          {manager.businessInfo?.address ? (
                            <p className="mt-0.5 max-w-[14rem] truncate text-xs text-ink-muted">
                              {manager.businessInfo.address}
                            </p>
                          ) : null}
                        </Td>
                        <Td className="text-ink-soft">
                          {manager.packageCount}{" "}
                          <span className="text-xs text-ink-muted">
                            ({manager.activePackageCount} active)
                          </span>
                        </Td>
                        <Td className="text-ink-soft">
                          {manager.bookingCount}{" "}
                          <span className="text-xs text-ink-muted">
                            ({manager.completedBookingCount} completed)
                          </span>
                        </Td>
                        <Td className="whitespace-nowrap font-semibold text-ink">
                          {formatBDT(manager.totalRevenue)}
                        </Td>
                        <Td>
                          <UserStatusBadge status={manager.status} />
                        </Td>
                        <Td>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleStatus(manager)}
                              disabled={isBusy}
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                active
                                  ? "border border-line bg-surface text-ink hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                  : "bg-emerald-600 text-white hover:bg-emerald-700"
                              }`}
                            >
                              {isBusy ? (
                                <Loader2
                                  className="size-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : active ? null : (
                                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                              )}
                              {active ? "Deactivate" : "Activate"}
                            </button>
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
    </>
  );
}
