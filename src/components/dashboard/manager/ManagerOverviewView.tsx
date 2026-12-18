"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarRange,
  CheckCircle2,
  Clock,
  CreditCard,
  Inbox,
  Package,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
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
import { authClient } from "@/lib/auth-client";
import { fetchManagerBookings, type Booking } from "@/lib/bookings";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";
import { fetchMyPackages, type Package as CateringPackage } from "@/lib/packages";
import { fetchManagerTransactions, type Transaction } from "@/lib/payments";

const ACTIVE_STATUSES = new Set(["Confirmed", "Preparation", "In Progress"]);

export function ManagerOverviewView() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string | null } | undefined;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetchMyPackages(controller.signal),
      fetchManagerBookings(undefined, controller.signal),
      fetchManagerTransactions(controller.signal),
    ])
      .then(([packageData, bookingData, transactionData]) => {
        setPackages(packageData);
        setBookings(bookingData);
        setTransactions(transactionData);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load your overview right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const stats = useMemo(() => {
    const pendingRequests = bookings.filter((b) => b.status === "Pending").length;
    const confirmedEvents = bookings.filter((b) => ACTIVE_STATUSES.has(b.status)).length;
    const completedEvents = bookings.filter((b) => b.status === "Completed").length;
    const paidTransactions = transactions.filter((t) => t.status === "Paid");
    const pendingTransactions = transactions.filter((t) => t.status === "Pending");
    const totalRevenue = paidTransactions.reduce((sum, t) => sum + t.amount, 0);
    const pendingPaymentAmount = pendingTransactions.reduce((sum, t) => sum + t.amount, 0);
    const awaitingPayment = bookings.filter(
      (b) => b.status === "Completed" && b.paymentStatus === "Unpaid"
    );
    const awaitingPaymentAmount = awaitingPayment.reduce(
      (sum, b) => sum + b.totalAmount,
      0
    );
    const availablePackages = packages.filter((p) => p.isAvailable !== false).length;
    return {
      pendingRequests,
      confirmedEvents,
      completedEvents,
      paidCount: paidTransactions.length,
      pendingCount: pendingTransactions.length,
      totalRevenue,
      pendingPaymentAmount,
      awaitingPayment,
      awaitingPaymentAmount,
      availablePackages,
    };
  }, [bookings, transactions, packages]);

  const recentBookings = bookings.slice(0, 5);

  return (
    <>
      <PageHeader
        eyebrow="Manager Overview"
        title={
          <>
            Welcome back, <span className="italic text-saffron">{firstName}.</span>
          </>
        }
        subtitle="Run your catering business from one calm place — publish menus, accept requests and guide every confirmed event to completion."
        action={
          <Link
            href="/dashboard/manager/packages"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            Add / Manage Packages
          </Link>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading your overview…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Total Packages"
              value={packages.length}
              hint={`${stats.availablePackages} available for booking`}
              icon={Package}
              tone="amber"
            />
            <StatCard
              label="Booking Requests"
              value={stats.pendingRequests}
              hint="Pending your decision"
              icon={Inbox}
              tone="amber"
            />
            <StatCard
              label="Confirmed Events"
              value={stats.confirmedEvents}
              hint="Confirmed, preparing or in progress"
              icon={CalendarRange}
              tone="sky"
            />
            <StatCard
              label="Completed Events"
              value={stats.completedEvents}
              hint="Ready for customer payment"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Revenue Received"
              value={formatBDT(stats.totalRevenue)}
              hint={`${stats.paidCount} successful transaction${stats.paidCount === 1 ? "" : "s"}`}
              icon={Wallet}
              tone="violet"
            />
            <StatCard
              label="Awaiting Payment"
              value={formatBDT(stats.awaitingPaymentAmount)}
              hint={`${stats.awaitingPayment.length} completed event${stats.awaitingPayment.length === 1 ? "" : "s"} unpaid`}
              icon={CreditCard}
              tone="rose"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="space-y-6">
              <SectionCard
                title="Completed Events Awaiting Payment"
                description="These events are finished — payment unlocks for the customer automatically."
                action={
                  <Link
                    href="/dashboard/manager/payments"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-accent transition hover:text-saffron-dark"
                  >
                    Payments & Revenue
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              >
                {stats.awaitingPayment.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="Nothing awaiting payment"
                    description="Every completed event is either paid or still progressing toward completion."
                  />
                ) : (
                  <TableWrap>
                    <thead>
                      <tr>
                        <Th>Customer</Th>
                        <Th>Package</Th>
                        <Th>Event Date</Th>
                        <Th>Total</Th>
                        <Th>Payment</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.awaitingPayment.slice(0, 5).map((booking) => (
                        <tr key={booking._id}>
                          <Td>
                            <p className="font-semibold text-ink">
                              {booking.customerName || "Customer"}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {booking.customerEmail || booking.eventType}
                            </p>
                          </Td>
                          <Td className="text-ink-soft">
                            {booking.packageSnapshot.name}
                          </Td>
                          <Td className="whitespace-nowrap text-ink-soft">
                            {formatDate(booking.eventDate)}
                          </Td>
                          <Td className="whitespace-nowrap font-semibold text-ink">
                            {formatBDT(booking.totalAmount)}
                          </Td>
                          <Td>
                            <PaymentStatusBadge status={booking.paymentStatus} />
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                )}
              </SectionCard>

              <SectionCard
                title="Recent Booking Requests"
                description="Latest bookings across your packages."
                action={
                  <Link
                    href="/dashboard/manager/bookings"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-accent transition hover:text-saffron-dark"
                  >
                    Review requests
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              >
                {recentBookings.length === 0 ? (
                  <EmptyState
                    icon={CalendarCheck}
                    title="No bookings yet"
                    description="Once customers request bookings for your packages, they will appear here."
                  />
                ) : (
                  <TableWrap>
                    <thead>
                      <tr>
                        <Th>Customer</Th>
                        <Th>Package</Th>
                        <Th>Event Date</Th>
                        <Th>Guests</Th>
                        <Th>Total</Th>
                        <Th>Status</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr key={booking._id}>
                          <Td>
                            <p className="font-semibold text-ink">
                              {booking.customerName || "Customer"}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {booking.eventType}
                            </p>
                          </Td>
                          <Td className="text-ink-soft">
                            {booking.packageSnapshot.name}
                          </Td>
                          <Td className="whitespace-nowrap text-ink-soft">
                            {formatDate(booking.eventDate)}
                          </Td>
                          <Td className="text-ink-soft">
                            {formatNumber(booking.guestCount)}
                          </Td>
                          <Td className="whitespace-nowrap font-semibold text-ink">
                            {formatBDT(booking.totalAmount)}
                          </Td>
                          <Td>
                            <BookingStatusBadge status={booking.status} />
                          </Td>
                        </tr>
                      ))}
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
                    Revenue snapshot
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                    {formatBDT(stats.totalRevenue)}
                  </h2>
                  <p className="mt-1 text-sm text-stone-300">
                    Total revenue received across{" "}
                    <span className="font-semibold text-white">
                      {stats.paidCount} successful transaction
                      {stats.paidCount === 1 ? "" : "s"}
                    </span>
                    .
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-stone-300">Pending payments</dt>
                      <dd className="font-semibold text-white">
                        {formatBDT(stats.pendingPaymentAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-stone-300">Pending checkouts</dt>
                      <dd className="font-semibold text-white">{stats.pendingCount}</dd>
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
                    Payments are marked Paid only by Stripe verification. Managers can
                    never mark a booking as paid manually.
                  </div>
                </div>
              </section>

              <SectionCard title="Quick Actions">
                <div className="space-y-2.5">
                  {[
                    {
                      href: "/dashboard/manager/bookings",
                      label: "Review Booking Requests",
                      icon: Inbox,
                    },
                    {
                      href: "/dashboard/manager/events",
                      label: "Run Confirmed Events",
                      icon: CalendarRange,
                    },
                    {
                      href: "/dashboard/manager/packages",
                      label: "Manage Packages & Menus",
                      icon: Package,
                    },
                    {
                      href: "/dashboard/manager/payments",
                      label: "Payments & Revenue",
                      icon: Wallet,
                    },
                    {
                      href: "/dashboard/manager/profile",
                      label: "Business Profile",
                      icon: Users,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Icon className="size-4 text-saffron-accent" aria-hidden="true" />
                          {item.label}
                        </span>
                        <ArrowUpRight
                          className="size-4 text-ink-muted transition group-hover:text-saffron-accent"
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
