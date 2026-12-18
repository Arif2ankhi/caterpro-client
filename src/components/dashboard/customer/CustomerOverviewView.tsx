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
  Loader2,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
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
import { UserAvatar } from "@/components/shared/UserAvatar";
import { authClient } from "@/lib/auth-client";
import { fetchMyBookings, type Booking } from "@/lib/bookings";
import { formatBDT, formatDate } from "@/lib/format";
import { fetchMyTransactions, type Transaction } from "@/lib/payments";

const ACTIVE_EVENT_STATUSES = new Set(["Confirmed", "Preparation", "In Progress"]);

export function CustomerOverviewView() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string | null } | undefined;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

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
      fetchMyBookings(controller.signal),
      fetchMyTransactions(controller.signal),
    ])
      .then(([bookingData, transactionData]) => {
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
    const pending = bookings.filter((booking) => booking.status === "Pending").length;
    const active = bookings.filter((booking) =>
      ACTIVE_EVENT_STATUSES.has(booking.status)
    ).length;
    const completed = bookings.filter(
      (booking) => booking.status === "Completed"
    ).length;
    const paid = transactions
      .filter((transaction) => transaction.status === "Succeeded")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    return { pending, active, completed, paid };
  }, [bookings, transactions]);

  const recentBookings = bookings.slice(0, 5);

  return (
    <>
      <PageHeader
        eyebrow="Customer Overview"
        title={
          <>
            Welcome back, <span className="italic text-saffron">{firstName}.</span>
          </>
        }
        subtitle="Track your catering requests, follow event progress live and pay only after your event is completed."
        action={
          <Link
            href="/dashboard/customer/packages"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            Explore Packages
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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total Bookings"
              value={bookings.length}
              hint="All requests you have submitted"
              icon={CalendarCheck}
              tone="amber"
            />
            <StatCard
              label="Pending Requests"
              value={stats.pending}
              hint="Awaiting manager confirmation"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Upcoming Events"
              value={stats.active}
              hint="Confirmed, preparing or in progress"
              icon={CalendarRange}
              tone="sky"
            />
            <StatCard
              label="Completed Events"
              value={stats.completed}
              hint="Events ready for full payment"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Total Paid"
              value={formatBDT(stats.paid)}
              hint={`${transactions.filter((item) => item.status === "Succeeded").length} successful transaction${
                transactions.filter((item) => item.status === "Succeeded").length === 1 ? "" : "s"
              }`}
              icon={Wallet}
              tone="violet"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <SectionCard
              title="Recent Bookings"
              description="Your latest catering requests and their live status."
              action={
                <Link
                  href="/dashboard/customer/bookings"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-accent transition hover:text-saffron-dark"
                >
                  View all
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            >
              {recentBookings.length === 0 ? (
                <EmptyState
                  icon={UtensilsCrossed}
                  title="No bookings yet"
                  description="Browse curated catering packages and send your first booking request. You only pay after the event is completed."
                  action={
                    <Link
                      href="/dashboard/customer/packages"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                    >
                      Browse Packages
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  }
                />
              ) : (
                <TableWrap>
                  <thead>
                    <tr>
                      <Th>Package</Th>
                      <Th>Event Date</Th>
                      <Th>Guests</Th>
                      <Th>Total</Th>
                      <Th>Status</Th>
                      <Th>Payment</Th>
                      <Th className="text-right">Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr key={booking._id} className="group">
                        <Td>
                          <div className="flex items-center gap-3">
                            {booking.packageSnapshot.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={booking.packageSnapshot.image}
                                alt={booking.packageSnapshot.name}
                                className="size-10 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                                <UtensilsCrossed className="size-4" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">
                                {booking.packageSnapshot.name}
                              </p>
                              <p className="text-xs text-ink-muted">{booking.eventType}</p>
                            </div>
                          </div>
                        </Td>
                        <Td className="whitespace-nowrap text-ink-soft">
                          {formatDate(booking.eventDate)}
                        </Td>
                        <Td className="text-ink-soft">{booking.guestCount}</Td>
                        <Td className="whitespace-nowrap font-semibold text-ink">
                          {formatBDT(booking.totalAmount)}
                        </Td>
                        <Td>
                          <BookingStatusBadge status={booking.status} />
                        </Td>
                        <Td>
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </Td>
                        <Td className="text-right">
                          <Link
                            href={`/dashboard/customer/bookings/${booking._id}`}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent"
                          >
                            View Details
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </Link>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              )}
            </SectionCard>

            <div className="flex flex-col gap-6">
              <section className="relative overflow-hidden rounded-2xl bg-night p-6 text-white shadow-warm">
                <div
                  className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-saffron/20 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-amber-200">
                    <CreditCard className="size-3.5" aria-hidden="true" />
                    How payment works
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                    Pay only after your event is done.
                  </h2>
                  <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-stone-200">
                    <li className="flex items-start gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[0.65rem] font-bold text-amber-200">
                        1
                      </span>
                      Send a booking request — it starts as Pending while the caterer reviews.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[0.65rem] font-bold text-amber-200">
                        2
                      </span>
                      Once confirmed, follow your event through Preparation and In Progress.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[0.65rem] font-bold text-amber-200">
                        3
                      </span>
                      After the event is marked Completed, pay the full amount securely via
                      Stripe. No deposits or partial payments.
                    </li>
                  </ul>
                  <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-medium text-amber-200">
                    <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                    Totals are always calculated by CaterPro from the live package price.
                  </div>
                </div>
              </section>

              <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-saffron-tint via-surface to-cream-warm p-6 shadow-card">
                <div
                  className="pattern-dots pointer-events-none absolute -right-6 -top-6 size-32 opacity-60"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span className="grid size-11 place-items-center rounded-2xl bg-saffron text-white shadow-[0_10px_22px_-10px_rgba(217,119,6,0.9)]">
                    <Sparkles className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink">
                    Looking for inspiration?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    Explore live menus for weddings, corporate lunches, birthdays and family
                    gatherings — each with transparent per-person pricing.
                  </p>
                  <Link
                    href="/dashboard/customer/packages"
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-ink/90"
                  >
                    Browse Packages
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>

              <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
                <UserAvatar
                  name={user?.name}
                  image={(user as { image?: string | null } | undefined)?.image}
                  className="size-10 text-xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user?.name || "CaterPro customer"}
                  </p>
                  <p className="text-xs text-ink-muted">Customer account</p>
                </div>
                <Link
                  href="/dashboard/customer/profile"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-saffron-accent transition hover:text-saffron-dark"
                >
                  <ReceiptText className="size-3.5" aria-hidden="true" />
                  Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
