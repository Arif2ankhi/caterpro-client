"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  Inbox,
  Loader2,
  Package,
  ReceiptText,
  ShieldCheck,
  Tags,
  UserCheck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import {
  RoleBadge,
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
  fetchAdminStats,
  fetchAdminUsers,
  updateUserRole,
  updateUserStatus,
  type AdminManager,
  type AdminRole,
  type AdminStats,
  type AdminUser,
} from "@/lib/admin";
import {
  fetchAdminDashboard,
  type AdminDashboardStats,
} from "@/lib/dashboard";
import { BookingAnalyticsPanels } from "@/components/dashboard/BookingAnalytics";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";

const quickLinks = [
  {
    href: "/dashboard/admin/managers",
    label: "Manage Managers",
    description: "Authorize and activate catering partners",
    icon: UserCheck,
  },
  {
    href: "/dashboard/admin/customers",
    label: "Manage Customers",
    description: "Role changes and account status",
    icon: Users,
  },
  {
    href: "/dashboard/admin/packages",
    label: "Manage Packages",
    description: "Review menus across every manager",
    icon: Package,
  },
  {
    href: "/dashboard/admin/categories",
    label: "Manage Categories",
    description: "Create and refine catering collections",
    icon: Tags,
  },
  {
    href: "/dashboard/admin/bookings",
    label: "Manage Bookings",
    description: "Audit every request and event",
    icon: CalendarRange,
  },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    description: "Platform-wide Stripe payment history",
    icon: ReceiptText,
  },
];

export function AdminOverviewView() {
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardStats | null>(null);
  const [managers, setManagers] = useState<AdminManager[]>([]);
  const [customers, setCustomers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyKind, setBusyKind] = useState<"status" | "role" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetchAdminDashboard(controller.signal),
      fetchAdminStats(controller.signal),
      fetchAdminManagers(controller.signal),
      fetchAdminUsers({ role: "CUSTOMER" }, controller.signal),
    ])
      .then(([dashboardData, statsData, managerData, customerData]) => {
        setDashboard(dashboardData);
        setStats(statsData);
        setManagers(managerData);
        setCustomers(customerData);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load the admin overview right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const inactiveManagers = useMemo(
    () => managers.filter((manager) => manager.status.toLowerCase() !== "active").length,
    [managers]
  );

  async function toggleManagerStatus(manager: AdminManager) {
    if (busyId) return;
    const nextStatus = manager.status.toLowerCase() === "active" ? "inactive" : "active";
    setBusyId(manager._id);
    setBusyKind("status");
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
            : `${manager.name}'s account is inactive; their packages are hidden from customers.`,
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
      setBusyKind(null);
    }
  }

  async function changeCustomerRole(customer: AdminUser, role: AdminRole) {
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
        description: `${customer.name} is now a ${role.toLowerCase()} account.`,
      });
      if (role !== "CUSTOMER") {
        setRetryKey((key) => key + 1);
      }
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

  async function toggleCustomerStatus(customer: AdminUser) {
    if (busyId) return;
    const nextStatus = customer.status.toLowerCase() === "active" ? "inactive" : "active";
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
        eyebrow="Admin Overview"
        title={
          <>
            Platform pulse, <span className="italic text-saffron">at a glance.</span>
          </>
        }
        subtitle="Govern managers and customers, keep packages and categories healthy, and audit every booking and Stripe transaction from one command center."
        action={
          <Link
            href="/dashboard/admin/bookings"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            <Inbox className="size-4" aria-hidden="true" />
            View All Bookings
          </Link>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading || !stats || !dashboard ? (
        <LoadingPanel label="Loading platform overview…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Total Customers"
              value={formatNumber(dashboard.totalCustomers)}
              hint={`${stats.totalUsers} total accounts · ${stats.totalAdmins} admin${stats.totalAdmins === 1 ? "" : "s"}`}
              icon={Users}
              tone="amber"
            />
            <StatCard
              label="Total Managers"
              value={formatNumber(dashboard.totalManagers)}
              hint={`${inactiveManagers} inactive manager${inactiveManagers === 1 ? "" : "s"}`}
              icon={UserCheck}
              tone="emerald"
            />
            <StatCard
              label="Total Packages"
              value={formatNumber(dashboard.totalPackages)}
              hint={`${stats.activePackages} available for booking`}
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Total Bookings"
              value={formatNumber(dashboard.totalBookings)}
              hint={`${dashboard.totalCompletedEvents} completed event${dashboard.totalCompletedEvents === 1 ? "" : "s"}`}
              icon={CalendarRange}
              tone="violet"
            />
            <StatCard
              label="Completed Events"
              value={formatNumber(dashboard.totalCompletedEvents)}
              hint={`${stats.awaitingPaymentCount} awaiting payment`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Revenue Received"
              value={formatBDT(dashboard.totalRevenueReceived)}
              hint={`${stats.paidTransactions} successful transaction${stats.paidTransactions === 1 ? "" : "s"}`}
              icon={Wallet}
              tone="emerald"
            />
          </div>

          <BookingAnalyticsPanels analytics={dashboard.analytics} showManagers />

          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="space-y-6">
              <SectionCard
                title="Manager Authorization & Activation"
                description="Activate catering partners so they can access their dashboard and accept bookings. Deactivated managers' packages are hidden from customers."
                action={
                  <Link
                    href="/dashboard/admin/managers"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-accent transition hover:text-saffron-dark"
                  >
                    View all managers
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              >
                {managers.length === 0 ? (
                  <EmptyState
                    icon={UserCheck}
                    title="No managers yet"
                    description="Promote a customer to Manager from Manage Customers to authorize a new catering partner."
                    action={
                      <Link
                        href="/dashboard/admin/customers"
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                      >
                        Manage Customers
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    }
                  />
                ) : (
                  <>
                    {inactiveManagers > 0 ? (
                      <p className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {inactiveManagers} manager account
                        {inactiveManagers === 1 ? " is" : "s are"} inactive and cannot
                        access the dashboard or receive bookings.
                      </p>
                    ) : null}
                    <TableWrap>
                      <thead>
                        <tr>
                          <Th>Manager</Th>
                          <Th>Business</Th>
                          <Th>Packages</Th>
                          <Th>Bookings</Th>
                          <Th>Revenue</Th>
                          <Th>Status</Th>
                          <Th className="text-right">Access</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {managers.slice(0, 5).map((manager) => {
                          const active = manager.status.toLowerCase() === "active";
                          const isBusy = busyId === manager._id && busyKind === "status";
                          return (
                            <tr key={manager._id}>
                              <Td>
                                <p className="font-semibold text-ink">{manager.name}</p>
                                <p className="text-xs text-ink-muted">{manager.email}</p>
                              </Td>
                              <Td className="text-ink-soft">
                                {manager.businessInfo?.businessName || "—"}
                              </Td>
                              <Td className="text-ink-soft">
                                {manager.packageCount}{" "}
                                <span className="text-xs text-ink-muted">
                                  ({manager.activePackageCount} active)
                                </span>
                              </Td>
                              <Td className="text-ink-soft">{manager.bookingCount}</Td>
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
                                    onClick={() => toggleManagerStatus(manager)}
                                    disabled={Boolean(busyId)}
                                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                      active
                                        ? "border border-line bg-surface text-ink hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                                    }`}
                                  >
                                    {isBusy ? (
                                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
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
                  </>
                )}
              </SectionCard>

              <SectionCard
                title="Customer Role Changes"
                description="Promote customers to managers, adjust roles or deactivate accounts. Role changes take effect on their next request."
                action={
                  <Link
                    href="/dashboard/admin/customers"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-accent transition hover:text-saffron-dark"
                  >
                    View all customers
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              >
                {customers.length === 0 ? (
                  <EmptyState
                    icon={UserRound}
                    title="No customers yet"
                    description="New signups appear here with the Customer role by default."
                  />
                ) : (
                  <TableWrap>
                    <thead>
                      <tr>
                        <Th>Customer</Th>
                        <Th>Joined</Th>
                        <Th>Role</Th>
                        <Th>Status</Th>
                        <Th className="text-right">Change Role</Th>
                        <Th className="text-right">Account</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.slice(0, 5).map((customer) => {
                        const active = customer.status.toLowerCase() === "active";
                        const isRoleBusy = busyId === customer._id && busyKind === "role";
                        const isStatusBusy = busyId === customer._id && busyKind === "status";
                        return (
                          <tr key={customer._id}>
                            <Td>
                              <p className="font-semibold text-ink">{customer.name}</p>
                              <p className="text-xs text-ink-muted">{customer.email}</p>
                            </Td>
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
                                    changeCustomerRole(
                                      customer,
                                      event.target.value as AdminRole
                                    )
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
                                  onClick={() => toggleCustomerStatus(customer)}
                                  disabled={Boolean(busyId)}
                                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                    active
                                      ? "border border-line bg-surface text-ink hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                                  }`}
                                >
                                  {isStatusBusy ? (
                                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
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

            <div className="space-y-6">
              <section className="relative overflow-hidden rounded-2xl bg-night p-6 text-white shadow-warm">
                <div
                  className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-saffron/20 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-amber-200">
                    <ReceiptText className="size-3.5" aria-hidden="true" />
                    Payment integrity
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                    {formatBDT(dashboard.totalRevenueReceived)}
                  </h2>
                  <p className="mt-1 text-sm text-stone-300">
                    Verified revenue across{" "}
                    <span className="font-semibold text-white">
                      {stats.paidTransactions} successful transaction
                      {stats.paidTransactions === 1 ? "" : "s"}
                    </span>
                    .
                  </p>
                  <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-stone-300">Total transactions</dt>
                      <dd className="font-semibold text-white">
                        {stats.totalTransactions}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-stone-300">Pending checkouts</dt>
                      <dd className="font-semibold text-white">
                        {stats.pendingTransactions}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-stone-300">Completed &amp; unpaid</dt>
                      <dd className="font-semibold text-white">
                        {formatBDT(stats.awaitingPaymentAmount)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-amber-200">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    Only Stripe verification marks a booking Paid. No manual payment
                    overrides, deposits or partial payments exist anywhere on the platform.
                  </div>
                </div>
              </section>

              <SectionCard
                title="Management Shortcuts"
                description="Jump straight into platform administration."
              >
                <div className="space-y-2.5">
                  {quickLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3 text-sm transition hover:border-saffron/50 hover:bg-saffron-tint"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">
                              {item.label}
                            </span>
                            <span className="block truncate text-xs text-ink-soft">
                              {item.description}
                            </span>
                          </span>
                        </span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-ink-muted transition group-hover:text-saffron-accent"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </SectionCard>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
