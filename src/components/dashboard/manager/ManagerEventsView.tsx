"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChefHat,
  Clock,
  List,
  Loader2,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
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
  NEXT_EVENT_STATUS,
  fetchManagerBookings,
  updateBookingStatus,
  type Booking,
  type BookingStatus,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";
import { ManagerEventsCalendar } from "./ManagerEventsCalendar";

const EVENT_FLOW: BookingStatus[] = [
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

const ACTIVE_EVENT_STATUSES = new Set<BookingStatus>([
  "Confirmed",
  "Preparation",
  "In Progress",
]);

type EventTab = "active" | "completed" | "all";
type EventView = "list" | "calendar";

export function ManagerEventsView() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [tab, setTab] = useState<EventTab>("active");
  const [view, setView] = useState<EventView>("list");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
            : "Could not load your confirmed events right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const events = useMemo(
    () => bookings.filter((booking) => EVENT_FLOW.includes(booking.status)),
    [bookings]
  );

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const booking of events) {
      counts[booking.status] = (counts[booking.status] ?? 0) + 1;
    }
    return counts;
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (tab === "active") {
      return events.filter((booking) => ACTIVE_EVENT_STATUSES.has(booking.status));
    }
    if (tab === "completed") {
      return events.filter((booking) => booking.status === "Completed");
    }
    return events;
  }, [events, tab]);

  const activeCount = events.filter((booking) =>
    ACTIVE_EVENT_STATUSES.has(booking.status)
  ).length;
  const completedCount = stageCounts.Completed ?? 0;

  async function handleAdvance(booking: Booking) {
    const next = NEXT_EVENT_STATUS[booking.status];
    if (!next || updatingId) return;
    setUpdatingId(booking._id);
    try {
      const updated = await updateBookingStatus(booking._id, next);
      setBookings((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
      toast({
        variant: "success",
        title: `Event moved to ${next}`,
        description:
          next === "Completed"
            ? "The event is completed. Full payment is now unlocked for the customer via Stripe."
            : `${booking.packageSnapshot.name} is now in ${next}.`,
      });
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not advance event status",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Confirmed Events"
        title={
          <>
            From confirmed to <span className="italic text-saffron">completed.</span>
          </>
        }
        subtitle="Move accepted events forward through Preparation, In Progress and Completed. Status flows forward only — payment is unlocked for the customer once the event is Completed."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-line bg-cream p-1">
              {(
                [
                  { key: "list", label: "List", icon: List },
                  { key: "calendar", label: "Calendar", icon: CalendarDays },
                ] as Array<{
                  key: EventView;
                  label: string;
                  icon: typeof List;
                }>
              ).map((item) => {
                const Icon = item.icon;
                const isActive = view === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setView(item.key)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <Link
              href="/dashboard/manager/bookings"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
            >
              <ChefHat className="size-4 text-saffron-accent" aria-hidden="true" />
              Booking Requests
            </Link>
          </div>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading confirmed events…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Confirmed"
              value={stageCounts.Confirmed ?? 0}
              hint="Accepted, ready for preparation"
              icon={CalendarRange}
              tone="sky"
            />
            <StatCard
              label="Preparation"
              value={stageCounts.Preparation ?? 0}
              hint="Menus and logistics underway"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="In Progress"
              value={stageCounts["In Progress"] ?? 0}
              hint="Events happening now"
              icon={PlayCircle}
              tone="violet"
            />
            <StatCard
              label="Completed"
              value={completedCount}
              hint="Payment unlocked for customers"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <section className="flex flex-col gap-3 rounded-2xl border border-saffron/25 bg-gradient-to-r from-saffron-tint via-surface to-cream p-5 shadow-card lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-saffron text-white">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Forward-only workflow</p>
                <p className="text-xs text-ink-soft">
                  Finalize the event first — payment is between the customer and Stripe.
                </p>
              </div>
            </div>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {EVENT_FLOW.map((stage, index) => (
                <li key={stage} className="flex items-center gap-2">
                  <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-ink">
                    {stage}
                  </span>
                  {index < EVENT_FLOW.length - 1 ? (
                    <ArrowRight className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          {view === "calendar" ? (
            <SectionCard
              title="Events Calendar"
              description="Confirmed, in-progress and completed bookings plotted on their event date. Click an event to see details."
              action={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                  <CalendarRange className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  {formatNumber(events.length)} event{events.length === 1 ? "" : "s"}
                </span>
              }
            >
              {events.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No events to plot yet"
                  description="Accepted bookings appear on the calendar as soon as they are Confirmed."
                  action={
                    <Link
                      href="/dashboard/manager/bookings"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                    >
                      Review Booking Requests
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  }
                />
              ) : (
                <ManagerEventsCalendar events={events} />
              )}
            </SectionCard>
          ) : (
          <SectionCard
            title="Your Events"
            description="Advance each event one step at a time. Payment status is read-only here."
            action={
              <div className="inline-flex rounded-full border border-line bg-cream p-1">
                {(
                  [
                    { key: "active", label: `Active (${activeCount})` },
                    { key: "completed", label: `Completed (${completedCount})` },
                    { key: "all", label: `All (${events.length})` },
                  ] as Array<{ key: EventTab; label: string }>
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    aria-pressed={tab === item.key}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      tab === item.key
                        ? "bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          >
            {filteredEvents.length === 0 ? (
              <EmptyState
                icon={CalendarRange}
                title={
                  tab === "completed"
                    ? "No completed events yet"
                    : tab === "active"
                      ? "No active confirmed events"
                      : "No confirmed events yet"
                }
                description={
                  tab === "active"
                    ? "Accept pending booking requests and they will move here as Confirmed events ready to prepare."
                    : "Accepted events appear here as they progress through preparation, in progress and completion."
                }
                action={
                  <Link
                    href="/dashboard/manager/bookings"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                  >
                    Review Booking Requests
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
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
                    <Th>Payment</Th>
                    <Th>Event Status</Th>
                    <Th className="text-right">Next Step</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((booking) => {
                    const next = NEXT_EVENT_STATUS[booking.status];
                    const isUpdating = updatingId === booking._id;
                    return (
                      <tr key={booking._id}>
                        <Td>
                          <p className="font-semibold text-ink">
                            {booking.customerName || "Customer"}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {booking.customerEmail || booking.eventType}
                          </p>
                        </Td>
                        <Td>
                          <p className="font-semibold text-ink">
                            {booking.packageSnapshot.name}
                          </p>
                          <p className="text-xs text-ink-muted">{booking.location}</p>
                        </Td>
                        <Td className="whitespace-nowrap text-ink-soft">
                          {formatDate(booking.eventDate)}
                        </Td>
                        <Td className="text-ink-soft">
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                            {formatNumber(booking.guestCount)}
                          </span>
                        </Td>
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
                          <div className="flex justify-end">
                            {next ? (
                              <button
                                type="button"
                                onClick={() => handleAdvance(booking)}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-saffron px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {isUpdating ? (
                                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <ArrowRight className="size-3.5" aria-hidden="true" />
                                )}
                                Move to {next}
                              </button>
                            ) : booking.status === "Completed" ? (
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                                {booking.paymentStatus === "Paid"
                                  ? "Completed & Paid"
                                  : "Completed — awaits Stripe"}
                              </span>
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
          )}

          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3.5 text-xs leading-relaxed text-ink-soft shadow-card">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
            <p>
              Event status only moves forward: Confirmed → Preparation → In Progress →
              Completed. Managers can never mark a booking as paid — payment status changes
              only after Stripe verifies the customer&apos;s full payment.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
