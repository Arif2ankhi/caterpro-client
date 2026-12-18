"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle2,
  Inbox,
  Loader2,
  MapPin,
  ShieldCheck,
  Users,
  X,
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
import { useToast } from "@/components/shared/ToastProvider";
import {
  acceptBooking,
  fetchManagerBookings,
  rejectBooking,
  type Booking,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatEventDate, formatNumber } from "@/lib/format";

const filterTabs = ["Pending", "Confirmed", "Rejected", "Cancelled", "All"] as const;

export function ManagerBookingsView() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("Pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"accept" | "reject" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchManagerBookings(undefined, controller.signal)
      .then((data) => setBookings(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load booking requests right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: bookings.length };
    for (const booking of bookings) {
      map[booking.status] = (map[booking.status] ?? 0) + 1;
    }
    return map;
  }, [bookings]);

  const filteredBookings = useMemo(
    () =>
      statusFilter === "All"
        ? bookings
        : bookings.filter((booking) => booking.status === statusFilter),
    [bookings, statusFilter]
  );

  async function handleDecision(booking: Booking, action: "accept" | "reject") {
    if (busyId) return;
    if (action === "reject") {
      const confirmed = window.confirm(
        `Reject the booking request from ${booking.customerName || "this customer"} for "${booking.packageSnapshot.name}"?`
      );
      if (!confirmed) return;
    }
    setBusyId(booking._id);
    setBusyAction(action);
    try {
      const updated =
        action === "accept"
          ? await acceptBooking(booking._id)
          : await rejectBooking(booking._id);
      setBookings((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
      toast({
        variant: "success",
        title: action === "accept" ? "Booking confirmed" : "Booking rejected",
        description:
          action === "accept"
            ? `${booking.customerName || "The customer"}'s event is confirmed and ready to prepare.`
            : `The request for ${booking.packageSnapshot.name} was rejected.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: action === "accept" ? "Could not accept booking" : "Could not reject booking",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
      setBusyAction(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Booking Requests"
        title={
          <>
            Incoming requests, <span className="italic text-saffron">your call.</span>
          </>
        }
        subtitle="Accept or reject pending booking requests for your packages. Prices and totals are calculated by CaterPro and cannot be edited or negotiated."
        action={
          <Link
            href="/dashboard/manager/events"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
          >
            <CalendarCheck className="size-4 text-saffron-accent" aria-hidden="true" />
            Confirmed Events
          </Link>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading booking requests…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Pending Requests"
              value={counts.Pending ?? 0}
              hint="Waiting for accept or reject"
              icon={Inbox}
              tone="amber"
            />
            <StatCard
              label="Confirmed"
              value={counts.Confirmed ?? 0}
              hint="Accepted, ready to prepare"
              icon={CheckCircle2}
              tone="sky"
            />
            <StatCard
              label="Rejected"
              value={counts.Rejected ?? 0}
              hint="Declined requests"
              icon={X}
              tone="rose"
            />
            <StatCard
              label="All Requests"
              value={bookings.length}
              hint="Across all your packages"
              icon={CalendarCheck}
              tone="stone"
            />
          </div>

          <SectionCard
            title="Booking Requests"
            description="Review request details, accept to move an event to Confirmed, or reject it."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <ShieldCheck className="size-3.5 text-saffron-accent" aria-hidden="true" />
                Fixed server pricing
              </span>
            }
          >
            <div className="mb-5 flex flex-wrap gap-2">
              {filterTabs.map((tab) => {
                const active = statusFilter === tab;
                const count = counts[tab] ?? 0;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                        : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                    }`}
                  >
                    {tab}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[0.6rem] font-bold ${
                        active ? "bg-white/20 text-white" : "bg-cream text-ink-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredBookings.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title={
                  statusFilter === "Pending"
                    ? "No pending booking requests"
                    : `No ${statusFilter.toLowerCase()} bookings`
                }
                description={
                  statusFilter === "Pending"
                    ? "New requests from customers will land here for your decision. In the meantime, review your confirmed events."
                    : "Try another filter to see bookings in a different status."
                }
                action={
                  statusFilter === "Pending" ? (
                    <Link
                      href="/dashboard/manager/events"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                    >
                      View Confirmed Events
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStatusFilter("All")}
                      className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink transition hover:border-saffron/40"
                    >
                      Show all requests
                    </button>
                  )
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Customer</Th>
                    <Th>Package</Th>
                    <Th>Event</Th>
                    <Th>Guests</Th>
                    <Th>Total</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Decision</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => {
                    const isPending = booking.status === "Pending";
                    const isBusy = busyId === booking._id;
                    return (
                      <tr key={booking._id}>
                        <Td>
                          <p className="font-semibold text-ink">
                            {booking.customerName || "Customer"}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {booking.customerEmail || "No email on file"}
                          </p>
                        </Td>
                        <Td>
                          <p className="font-semibold text-ink">
                            {booking.packageSnapshot.name}
                          </p>
                          <p className="text-xs text-ink-muted">{booking.eventType}</p>
                        </Td>
                        <Td>
                          <p className="whitespace-nowrap text-ink-soft">
                            {formatDate(booking.eventDate)}
                          </p>
                          <p className="mt-0.5 flex max-w-[13rem] items-center gap-1 truncate text-xs text-ink-muted">
                            <MapPin className="size-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{booking.location}</span>
                          </p>
                        </Td>
                        <Td className="text-ink-soft">
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                            {formatNumber(booking.guestCount)}
                          </span>
                        </Td>
                        <Td className="whitespace-nowrap">
                          <p className="font-semibold text-ink">
                            {formatBDT(booking.totalAmount)}
                          </p>
                          <p className="mt-0.5">
                            <PaymentStatusBadge status={booking.paymentStatus} />
                          </p>
                        </Td>
                        <Td>
                          <BookingStatusBadge status={booking.status} />
                        </Td>
                        <Td>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {isPending ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDecision(booking, "accept")}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {isBusy && busyAction === "accept" ? (
                                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <Check className="size-3.5" aria-hidden="true" />
                                  )}
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDecision(booking, "reject")}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                                >
                                  {isBusy && busyAction === "reject" ? (
                                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <X className="size-3.5" aria-hidden="true" />
                                  )}
                                  Reject
                                </button>
                              </>
                            ) : ["Confirmed", "Preparation", "In Progress", "Completed"].includes(
                                booking.status
                              ) ? (
                              <Link
                                href="/dashboard/manager/events"
                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent"
                              >
                                Manage Event
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                              </Link>
                            ) : (
                              <span className="text-xs font-medium text-ink-muted">
                                {booking.status === "Rejected"
                                  ? "Declined — no action"
                                  : "Closed — no action"}
                              </span>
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

          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3.5 text-xs leading-relaxed text-ink-soft shadow-card">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
            <p>
              Booking totals are computed on the server from your package price and the
              customer&apos;s guest count. Managers cannot edit prices, issue quotations or
              negotiate — events advance through Confirmed, Preparation, In Progress and
              Completed on the Confirmed Events page.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
