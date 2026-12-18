"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Search,
  Users,
  UserRound,
  UserX,
} from "lucide-react";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadges";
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
  fetchAdminUsers,
  updateUserRole,
  updateUserStatus,
  type AdminRole,
  type AdminUser,
} from "@/lib/admin";
import { formatDate } from "@/lib/format";

export function AdminCustomersView() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyKind, setBusyKind] = useState<"role" | "status" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAdminUsers({ role: "CUSTOMER" }, controller.signal)
      .then((data) => setCustomers(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load customers right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const isActive = customer.status.toLowerCase() === "active";
      if (statusFilter === "Active" && !isActive) return false;
      if (statusFilter === "Inactive" && isActive) return false;
      if (!term) return true;
      return (
        customer.name.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term)
      );
    });
  }, [customers, search, statusFilter]);

  const stats = useMemo(() => {
    const active = customers.filter((c) => c.status.toLowerCase() === "active").length;
    const withPhone = customers.filter((c) => Boolean(c.phone?.trim())).length;
    return { active, inactive: customers.length - active, withPhone };
  }, [customers]);

  async function changeRole(customer: AdminUser, role: AdminRole) {
    if (busyId || customer.role === role) return;
    setBusyId(customer._id);
    setBusyKind("role");
    try {
      const updated = await updateUserRole(customer._id, role);
      setCustomers((current) =>
        role === "CUSTOMER"
          ? current.map((item) =>
              item._id === updated._id ? { ...item, role: updated.role } : item
            )
          : current.filter((item) => item._id !== updated._id)
      );
      toast({
        variant: "success",
        title: "Role updated",
        description:
          role === "CUSTOMER"
            ? `${customer.name} remains a customer.`
            : `${customer.name} is now a ${role.toLowerCase()}. Their dashboard access updates immediately.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not change role",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
      setBusyKind(null);
    }
  }

  async function toggleStatus(customer: AdminUser) {
    if (busyId) return;
    const nextStatus =
      customer.status.toLowerCase() === "active" ? "inactive" : "active";
    setBusyId(customer._id);
    setBusyKind("status");
    try {
      const updated = await updateUserStatus(customer._id, nextStatus);
      setCustomers((current) =>
        current.map((item) =>
          item._id === updated._id ? { ...item, status: updated.status } : item
        )
      );
      toast({
        variant: "success",
        title: nextStatus === "active" ? "Customer activated" : "Customer deactivated",
        description: `${customer.name} is now ${nextStatus}.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not update customer",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
      setBusyKind(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage Customers"
        title={
          <>
            Every customer, <span className="italic text-saffron">accountable.</span>
          </>
        }
        subtitle="Review customer accounts, change roles and control account status. Promoting a customer to Manager authorizes them to publish packages and receive bookings."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading customers…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Customers"
              value={customers.length}
              hint="Accounts with the Customer role"
              icon={Users}
              tone="amber"
            />
            <StatCard
              label="Active"
              value={stats.active}
              hint="Can sign in and book packages"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Inactive"
              value={stats.inactive}
              hint="Deactivated by an admin"
              icon={UserX}
              tone="rose"
            />
            <StatCard
              label="Contact on File"
              value={stats.withPhone}
              hint="Customers with a phone number"
              icon={UserRound}
              tone="sky"
            />
          </div>

          <SectionCard
            title="Customer Accounts"
            description="Change a customer's role or deactivate their account. Admin accounts are protected from removing the last administrator."
            action={
              <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                {filteredCustomers.length} of {customers.length}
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
                  aria-label="Search customers"
                  placeholder="Search name or email…"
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

            {filteredCustomers.length === 0 ? (
              <EmptyState
                icon={Users}
                title={
                  customers.length === 0
                    ? "No customers yet"
                    : "No customers match your filters"
                }
                description={
                  customers.length === 0
                    ? "New signups create a Customer account automatically."
                    : "Try a different search term or status filter."
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Customer</Th>
                    <Th>Phone</Th>
                    <Th>Joined</Th>
                    <Th>Role</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Change Role</Th>
                    <Th className="text-right">Account</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => {
                    const active = customer.status.toLowerCase() === "active";
                    const isRoleBusy = busyId === customer._id && busyKind === "role";
                    const isStatusBusy = busyId === customer._id && busyKind === "status";
                    return (
                      <tr key={customer._id}>
                        <Td>
                          <p className="font-semibold text-ink">{customer.name}</p>
                          <p className="text-xs text-ink-muted">{customer.email}</p>
                        </Td>
                        <Td className="text-ink-soft">{customer.phone || "—"}</Td>
                        <Td className="whitespace-nowrap text-ink-soft">
                          {customer.createdAt ? formatDate(customer.createdAt) : "—"}
                        </Td>
                        <Td>
                          <RoleBadge role={customer.role} />
                        </Td>
                        <Td>
                          <UserStatusBadge status={customer.status} />
                        </Td>
                        <Td>
                          <div className="flex items-center justify-end gap-1.5">
                            <select
                              aria-label={`Change role for ${customer.name}`}
                              value={customer.role}
                              disabled={Boolean(busyId)}
                              onChange={(event) =>
                                changeRole(customer, event.target.value as AdminRole)
                              }
                              className="h-9 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15 disabled:opacity-60"
                            >
                              <option value="CUSTOMER">Customer</option>
                              <option value="MANAGER">Manager</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                            {isRoleBusy ? (
                              <Loader2
                                className="size-3.5 animate-spin text-saffron-accent"
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                        </Td>
                        <Td>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleStatus(customer)}
                              disabled={Boolean(busyId)}
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                active
                                  ? "border border-line bg-surface text-ink hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                  : "bg-emerald-600 text-white hover:bg-emerald-700"
                              }`}
                            >
                              {isStatusBusy ? (
                                <Loader2
                                  className="size-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : null}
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
