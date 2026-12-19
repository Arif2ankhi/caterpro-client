"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  CreditCard,
  Loader2,
  ReceiptText,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
  TransactionStatusBadge,
} from "@/components/dashboard/StatusBadges";
import {
  EmptyState,
  ErrorPanel,
  LoadingPanel,
  PageHeader,
  SectionCard,
  TableWrap,
  Td,
  Th,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import {
  BOOKING_STATUSES,
  cancelBooking,
  fetchMyBookings,
  type Booking,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import {
  createCheckoutSession,
  fetchMyTransactions,
  type Transaction,
} from "@/lib/payments";

const statusFilters = ["All", ...BOOKING_STATUSES] as const;

export function CustomerBookingsView() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"cancel" | "pay" | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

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
            : "Could not load your bookings right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const filteredBookings = useMemo(
    () =>
      statusFilter === "All"
        ? bookings
        : bookings.filter((booking) => booking.status === statusFilter),
    [bookings, statusFilter]
  );

  function handleCancel(booking: Booking) {
    if (busyId) return;
    setCancelTarget(booking);
  }

  async function confirmCancel() {
    const booking = cancelTarget;
    if (!booking || busyId) return;
    setBusyId(booking._id);
    setBusyAction("cancel");
    try {
      const updated = await cancelBooking(booking._id);
      setBookings((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
      toast({
        variant: "success",
        title: "Booking cancelled",
        description: `Your booking for ${booking.packageSnapshot.name} has been cancelled.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not cancel booking",
        description:
          caught instanceof Error
            ? caught.message
            : "Only Pending bookings can be cancelled.",
      });
    } finally {
      setBusyId(null);
      setBusyAction(null);
      setCancelTarget(null);
    }
  }

  async function handlePayNow(booking: Booking) {
    if (busyId) return;
    setBusyId(booking._id);
    setBusyAction("pay");
    try {
      const session = await createCheckoutSession(booking._id);
      window.location.assign(session.url);
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not start checkout",
        description:
          caught instanceof Error
            ? caught.message
            : "Please try again in a moment.",
      });
      setBusyId(null);
      setBusyAction(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="My Bookings"
        title={
          <>
            Your bookings, <span className="italic text-saffron">all in one place.</span>
          </>
        }
        subtitle="Follow each request from Pending to Completed. Cancel only while a request is Pending and pay only after the event is completed."
        action={
          <Link
            href="/dashboard/customer/packages"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            <UtensilsCrossed className="size-4" aria-hidden="true" />
            Book Another Package
          </Link>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading your bookings…" />
      ) : (
        <div className="space-y-7">
          <SectionCard
            title="Booking Requests"
            description="Every catering request tied to your account."
            action={
              <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                {filteredBookings.length} of {bookings.length}
              </span>
            }
          >
            <div className="mb-5 flex flex-wrap gap-2">
              {statusFilters.map((filter) => {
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

            {filteredBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title={
                  bookings.length === 0
                    ? "You haven't booked a package yet"
                    : "No bookings match this status"
                }
                description={
                  bookings.length === 0
                    ? "Explore our live catering menus and send your first booking request. No advance payment is needed."
                    : "Try another status filter to see your other bookings."
                }
                action={
                  bookings.length === 0 ? (
                    <Link
                      href="/dashboard/customer/packages"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                    >
                      Explore Packages
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStatusFilter("All")}
                      className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink transition hover:border-saffron/40"
                    >
                      Show all bookings
                    </button>
                  )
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
                    <Th>Payment</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => {
                    const canCancel = booking.status === "Pending";
                    const canPay =
                      booking.status === "Completed" &&
                      booking.paymentStatus === "Unpaid";
                    const isBusy = busyId === booking._id;
                    return (
                      <tr key={booking._id}>
                        <Td>
                          <div className="flex items-center gap-3">
                            {booking.packageSnapshot.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={booking.packageSnapshot.image}
                                alt={booking.packageSnapshot.name}
                                className="size-11 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                                <UtensilsCrossed className="size-4" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">
                                {booking.packageSnapshot.name}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {booking.eventType} · {booking.location}
                              </p>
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
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </Td>
                        <Td>
                          <BookingStatusBadge status={booking.status} />
                        </Td>
                        <Td>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <Link
                              href={`/dashboard/customer/bookings/${booking._id}`}
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint hover:text-saffron-accent"
                            >
                              View Details
                              <ArrowUpRight className="size-3.5" aria-hidden="true" />
                            </Link>
                            {canCancel ? (
                              <button
                                type="button"
                                onClick={() => handleCancel(booking)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                              >
                                {isBusy && busyAction === "cancel" ? (
                                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <XCircle className="size-3.5" aria-hidden="true" />
                                )}
                                Cancel
                              </button>
                            ) : null}
                            {canPay ? (
                              <button
                                type="button"
                                onClick={() => handlePayNow(booking)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-saffron px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {isBusy && busyAction === "pay" ? (
                                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <CreditCard className="size-3.5" aria-hidden="true" />
                                )}
                                Pay Now
                              </button>
                            ) : null}
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>

          <SectionCard
            title="Payment History"
            description="Every Stripe payment linked to your bookings."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <ReceiptText className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {transactions.length} record{transactions.length === 1 ? "" : "s"}
              </span>
            }
          >
            {transactions.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No payments yet"
                description="Payment unlocks only when an event is marked Completed. Once you pay via Stripe, your transaction history appears here."
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Package</Th>
                    <Th>Transaction ID</Th>
                    <Th>Method</Th>
                    <Th>Amount</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <Td className="font-semibold text-ink">
                        {transaction.packageName || "Catering booking"}
                      </Td>
                      <Td className="font-mono text-xs text-ink-soft">
                        {transaction.transactionId}
                      </Td>
                      <Td className="text-ink-soft">{transaction.paymentMethod}</Td>
                      <Td className="whitespace-nowrap font-semibold text-ink">
                        {formatBDT(transaction.amount)}
                      </Td>
                      <Td>
                        <TransactionStatusBadge status={transaction.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-ink-soft">
                        {formatDateTime(transaction.createdAt)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request?"
        description={
          cancelTarget
            ? `Cancel your pending booking for "${cancelTarget.packageSnapshot.name}"? This cannot be undone.`
            : ""
        }
        confirmText="Yes, Cancel Booking"
        cancelText="Keep Booking"
        variant="danger"
        loading={Boolean(busyId) && busyAction === "cancel"}
        onConfirm={() => void confirmCancel()}
        onCancel={() => {
          if (!busyId) setCancelTarget(null);
        }}
      />
    </>
  );
}
