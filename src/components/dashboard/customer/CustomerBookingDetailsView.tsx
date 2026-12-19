"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Users,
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
  SectionCard,
} from "@/components/dashboard/ui";
import { useToast } from "@/components/shared/ToastProvider";
import { BookingSummaryPrintModal } from "./BookingSummaryPrintModal";
import {
  cancelBooking,
  fetchBookingById,
  type Booking,
  type BookingStatus,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatDateTime, formatEventDate } from "@/lib/format";
import {
  createCheckoutSession,
  fetchMyTransactions,
  verifySession,
  type Transaction,
} from "@/lib/payments";

const TIMELINE_STEPS: Array<{
  status: BookingStatus;
  description: string;
}> = [
  { status: "Pending", description: "Request sent — waiting for the caterer's review." },
  { status: "Confirmed", description: "The caterer accepted your event." },
  { status: "Preparation", description: "Menu planning and logistics are underway." },
  { status: "In Progress", description: "Your catering team is running the event." },
  { status: "Completed", description: "Event finished — full payment is now unlocked." },
];

export function CustomerBookingDetailsView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [isPaying, setIsPaying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const paymentEffectHandled = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    Promise.all([
      fetchBookingById(bookingId, controller.signal),
      fetchMyTransactions(controller.signal),
    ])
      .then(([bookingData, transactionData]) => {
        setBooking(bookingData);
        setTransactions(transactionData);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error ? caught.message : "Could not load this booking."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [bookingId, retryKey]);

  useEffect(() => {
    if (paymentEffectHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    const sessionId = params.get("session_id");

    if (payment === "cancelled") {
      paymentEffectHandled.current = true;
      toast({
        variant: "info",
        title: "Checkout cancelled",
        description: "No payment was taken. You can pay whenever you're ready.",
      });
      router.replace(`/dashboard/customer/bookings/${bookingId}`, { scroll: false });
      return;
    }

    if (payment === "success" && sessionId) {
      paymentEffectHandled.current = true;
      setIsVerifying(true);
      verifySession(bookingId, sessionId)
        .then(() => {
          setPaymentConfirmed(true);
          setBooking((current) =>
            current
              ? {
                  ...current,
                  paymentStatus: "Paid",
                  paidAt: current.paidAt ?? new Date().toISOString(),
                }
              : current
          );
          toast({
            variant: "success",
            title: "Payment confirmed",
            description: "Your full payment was verified and the booking is now Paid.",
          });
          setRetryKey((key) => key + 1);
        })
        .catch((caught: unknown) => {
          toast({
            variant: "error",
            title: "Payment verification failed",
            description:
              caught instanceof Error
                ? caught.message
                : "We could not verify this payment. Please try again.",
          });
        })
        .finally(() => {
          setIsVerifying(false);
          router.replace(`/dashboard/customer/bookings/${bookingId}`, { scroll: false });
        });
    }
  }, [bookingId, router, toast]);

  const bookingTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.bookingId === bookingId),
    [transactions, bookingId]
  );

  async function handlePayNow() {
    if (!booking || isPaying) return;
    setIsPaying(true);
    try {
      const session = await createCheckoutSession(booking._id);
      window.location.assign(session.url);
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not start checkout",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
      setIsPaying(false);
    }
  }

  async function handleCancel() {
    if (!booking || isCancelling) return;
    setIsCancelling(true);
    try {
      const updated = await cancelBooking(booking._id);
      setBooking(updated);
      setConfirmCancel(false);
      toast({
        variant: "success",
        title: "Booking cancelled",
        description: `Your pending booking for ${booking.packageSnapshot.name} was cancelled.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not cancel booking",
        description:
          caught instanceof Error ? caught.message : "Only Pending bookings can be cancelled.",
      });
    } finally {
      setIsCancelling(false);
    }
  }

  if (isLoading) {
    return <LoadingPanel label="Loading booking details…" />;
  }

  if (error || !booking) {
    return (
      <div className="space-y-5">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-saffron/40 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Bookings
        </Link>
        {error ? (
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        ) : (
          <EmptyState title="Booking not found" description="This booking may no longer exist." />
        )}
      </div>
    );
  }

  const snapshot = booking.packageSnapshot;
  const canCancel = booking.status === "Pending";
  const canPay = booking.status === "Completed" && booking.paymentStatus !== "Paid";
  const isTerminal = booking.status === "Cancelled" || booking.status === "Rejected";
  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (step) => step.status === booking.status
  );
  const canDownloadSummary =
    ["Confirmed", "Preparation", "In Progress", "Completed"].includes(
      booking.status
    ) || booking.paymentStatus === "Paid";
  const paidTransaction =
    bookingTransactions.find((transaction) => transaction.status === "Succeeded") ??
    bookingTransactions[0] ??
    null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-saffron/40 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Bookings
        </Link>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Booking #{booking._id.slice(-6)}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-7">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.16),_transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            {snapshot.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={snapshot.image}
                alt={snapshot.name}
                className="size-20 shrink-0 rounded-2xl object-cover shadow-card sm:size-24"
              />
            ) : (
              <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent sm:size-24">
                <UtensilsCrossed className="size-8" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-saffron-accent">
                {booking.eventType}
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {snapshot.name}
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-saffron-accent" aria-hidden="true" />
                  {formatEventDate(booking.eventDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-4 text-saffron-accent" aria-hidden="true" />
                  {booking.guestCount} guests
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
            {canDownloadSummary ? (
              <button
                type="button"
                onClick={() => setSummaryOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-saffron px-4 text-xs font-semibold text-white shadow-[0_12px_26px_-14px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark"
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download PDF
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {paymentConfirmed ? (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-semibold">Payment confirmed.</span> Stripe verified your
            full payment and this booking is marked Paid.
          </p>
        </div>
      ) : null}

      {isVerifying ? (
        <div className="flex items-center gap-3 rounded-2xl border border-saffron/25 bg-saffron-tint px-4 py-3 text-sm font-medium text-saffron-accent">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Verifying your Stripe payment…
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <SectionCard
            title="Event Information"
            description="Details submitted with your booking request."
          >
            <dl className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-cream/50 p-4">
                <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  <CalendarDays className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  Event Date
                </dt>
                <dd className="mt-2 text-sm font-semibold text-ink">
                  {formatEventDate(booking.eventDate)}
                </dd>
              </div>
              <div className="rounded-2xl border border-line bg-cream/50 p-4">
                <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  Guest Count
                </dt>
                <dd className="mt-2 text-sm font-semibold text-ink">
                  {booking.guestCount} guests
                </dd>
              </div>
              <div className="rounded-2xl border border-line bg-cream/50 p-4">
                <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  <MapPin className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  Location
                </dt>
                <dd className="mt-2 text-sm font-semibold text-ink">{booking.location}</dd>
              </div>
              <div className="rounded-2xl border border-line bg-cream/50 p-4">
                <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  <Clock className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  Requested On
                </dt>
                <dd className="mt-2 text-sm font-semibold text-ink">
                  {formatDateTime(booking.createdAt)}
                </dd>
              </div>
              {booking.specialInstructions ? (
                <div className="rounded-2xl border border-line bg-cream/50 p-4 sm:col-span-2">
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                    Special Instructions
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {booking.specialInstructions}
                  </dd>
                </div>
              ) : null}
            </dl>

            {booking.managerName || booking.managerBusinessName ? (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-cream/50 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                  <ChefHat className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                    Catering Partner
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {booking.managerBusinessName || "CaterPro Partner Kitchen"}
                  </p>
                  {booking.managerName ? (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-soft">
                      <UserRound className="size-3.5" aria-hidden="true" />
                      {booking.managerName}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </SectionCard>

          <SectionCard
            title="Package & Menu"
            description="The package snapshot stored when you booked — preserved even if the menu changes later."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <UtensilsCrossed className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {snapshot.menuItems.length} dish{snapshot.menuItems.length === 1 ? "" : "es"}
              </span>
            }
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3 text-sm">
              <span className="text-ink-soft">Price per person (locked at booking)</span>
              <span className="font-display text-lg font-semibold text-ink">
                {formatBDT(snapshot.pricePerPerson)}
              </span>
            </div>

            {snapshot.menuItems.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line-strong bg-cream/40 px-4 py-6 text-center text-sm text-ink-soft">
                Menu details for this package are being finalized by the caterer.
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {snapshot.menuItems.map((item, index) => (
                  <li
                    key={`${item.name}-${index}`}
                    className="flex items-start gap-3 rounded-2xl border border-line bg-cream/40 p-3"
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                        <UtensilsCrossed className="size-4" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{item.name}</p>
                      {item.category ? (
                        <span className="mt-0.5 inline-block rounded-full bg-saffron-soft px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-saffron-accent">
                          {item.category}
                        </span>
                      ) : null}
                      {item.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard
            title="Payment History"
            description="Stripe transactions recorded for this booking."
          >
            {bookingTransactions.length === 0 ? (
              <div className="flex items-start gap-3 rounded-2xl border border-line bg-cream/50 p-4 text-sm text-ink-soft">
                <ReceiptText className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <p>
                  No payments yet. Payment unlocks once the event is marked{" "}
                  <span className="font-semibold text-ink">Completed</span> and is paid in
                  full — no deposits or partial payments.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {bookingTransactions.map((transaction) => (
                  <li
                    key={transaction._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-ink-soft">
                        {transaction.transactionId}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {transaction.paymentMethod} · {formatDateTime(transaction.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-ink">
                        {formatBDT(transaction.amount)}
                      </span>
                      <TransactionStatusBadge status={transaction.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-saffron/25 bg-gradient-to-br from-saffron-tint via-surface to-cream p-6 shadow-card">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-saffron-accent">
              Server-calculated total
            </p>
            <p className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">
              {formatBDT(booking.totalAmount)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {booking.guestCount} guests × {formatBDT(snapshot.pricePerPerson)} per person.
              The amount is computed and stored by CaterPro — never supplied by the browser.
            </p>

            <div className="mt-5 space-y-3 border-t border-saffron/20 pt-5">
              {booking.status === "Completed" && booking.paymentStatus === "Paid" ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Paid in full.</span> No further payment is
                    due for this booking.
                  </p>
                </div>
              ) : null}

              {canPay ? (
                <>
                  <button
                    type="button"
                    onClick={handlePayNow}
                    disabled={isPaying}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isPaying ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Opening secure checkout…
                      </>
                    ) : (
                      <>
                        <CreditCard className="size-4" aria-hidden="true" />
                        Pay Now — {formatBDT(booking.totalAmount)}
                      </>
                    )}
                  </button>
                  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-saffron-accent" aria-hidden="true" />
                    You will be redirected to Stripe to pay the full amount securely. Payment
                    is confirmed only after server-side verification.
                  </p>
                </>
              ) : null}

              {booking.status === "Completed" && booking.paymentStatus === "Pending" ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Payment pending.</span> We are waiting for
                    Stripe to confirm your checkout session.
                  </p>
                </div>
              ) : null}

              {!["Completed", "Cancelled", "Rejected"].includes(booking.status) ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface/70 p-4 text-sm text-ink-soft">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                  <p>
                    Payment stays locked until your event is marked{" "}
                    <span className="font-semibold text-ink">Completed</span>. No advance or
                    partial payments.
                  </p>
                </div>
              ) : null}

              {canCancel ? (
                confirmCancel ? (
                  <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-400/30 dark:bg-rose-500/10">
                    <p className="text-sm font-medium text-rose-800 dark:text-rose-200">
                      Cancel this pending booking? This cannot be undone.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isCancelling}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                      >
                        {isCancelling ? (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <XCircle className="size-3.5" aria-hidden="true" />
                        )}
                        Confirm Cancellation
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancel(false)}
                        disabled={isCancelling}
                        className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink transition hover:border-saffron/40 disabled:opacity-60"
                      >
                        Keep Booking
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-surface px-5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <XCircle className="size-4" aria-hidden="true" />
                    Cancel Booking
                  </button>
                )
              ) : null}
            </div>
          </section>

          <SectionCard title="Booking Status Timeline">
            {isTerminal ? (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-400/30 dark:bg-rose-500/10">
                <XCircle className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-300" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
                    Booking {booking.status.toLowerCase()}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                    {booking.status === "Cancelled"
                      ? "You cancelled this request while it was Pending. You can send a new booking request anytime."
                      : "The caterer could not accept this request. Browse other menus to find an alternative."}
                  </p>
                </div>
              </div>
            ) : null}

            <ol className="relative space-y-5">
              {TIMELINE_STEPS.map((step, index) => {
                const isDone = !isTerminal && index < currentStepIndex;
                const isCurrent = !isTerminal && index === currentStepIndex;
                return (
                  <li key={step.status} className="relative flex gap-4">
                    {index < TIMELINE_STEPS.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[0.95rem] top-8 h-[calc(100%+0.25rem)] w-px ${
                          isDone ? "bg-saffron/60" : "bg-line"
                        }`}
                      />
                    ) : null}
                    <span
                      className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                        isDone
                          ? "border-saffron bg-saffron text-white"
                          : isCurrent
                            ? "border-saffron bg-saffron-soft text-saffron-accent ring-4 ring-saffron/15"
                            : "border-line bg-cream text-ink-muted"
                      }`}
                    >
                      {isDone ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0 pt-1">
                      <p
                        className={`text-sm font-semibold ${
                          isDone || isCurrent ? "text-ink" : "text-ink-muted"
                        }`}
                      >
                        {step.status}
                        {isCurrent ? (
                          <span className="ml-2 inline-flex rounded-full bg-saffron-soft px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-saffron-accent">
                            Current
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 border-t border-line pt-4 text-xs text-ink-muted">
              Requested {formatDate(booking.createdAt)} · Last updated{" "}
              {formatDateTime(booking.updatedAt)}
            </p>
          </SectionCard>
        </div>
      </div>

      <BookingSummaryPrintModal
        open={summaryOpen}
        booking={booking}
        transaction={paidTransaction}
        onClose={() => setSummaryOpen(false)}
      />
    </div>
  );
}
