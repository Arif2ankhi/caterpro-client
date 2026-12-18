"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarRange,
  CheckCircle2,
  Clock,
  Inbox,
  Search,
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
import {
  BOOKING_STATUSES,
  fetchAllBookings,
  type Booking,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";

const statusFilters = ["All", ...BOOKING_STATUSES] as const;

export function AdminBookingsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAllBookings({}, controller.signal)
      .then((data) => setBookings(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load bookings right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const active = bookings.filter((b) =>
      ["Confirmed", "Preparation", "In Progress"].includes(b.status)
    ).length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    return { pending, active, completed };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (statusFilter !== "All" && booking.status !== statusFilter) return false;
      if (!term) return true;
      return (
        (booking.customerName || "").toLowerCase().includes(term) ||
        (booking.customerEmail || "").toLowerCase().includes(term) ||
        booking.packageSnapshot.name.toLowerCase().includes(term) ||
        (booking.managerName || "").toLowerCase().includes(term) ||
        (booking.managerBusinessName || "").toLowerCase().includes(term)
      );
    });
  }, [bookings, statusFilter, search]);

  return (
    <>
      <PageHeader
        eyebrow="Manage Bookings"
        title={
          <>
            Every booking, <span className="italic text-saffron">full visibility.</span>
          </>
        }
        subtitle="Audit all catering requests, confirmed events, cancellations and payment statuses across the platform. Bookings are read-only for admins — totals and statuses flow through their authorized roles."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading all bookings…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Bookings"
              value={bookings.length}
              hint="Across every customer and manager"
              icon={CalendarCheck}
              tone="amber"
            />
            <StatCard
              label="Pending Requests"
              value={stats.pending}
              hint="Awaiting manager decision"
              icon={Inbox}
              tone="rose"
            />
            <StatCard
              label="Active Events"
              value={stats.active}
              hint="Confirmed, preparing or in progress"
              icon={CalendarRange}
              tone="sky"
            />
            <StatCard
              label="Completed Events"
              value={stats.completed}
              hint="Full payment unlocked"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <SectionCard
            title="Platform Bookings"
            description="Newest bookings first, with customer, manager and package attribution."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <Clock className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {filteredBookings.length} of {bookings.length}
              </span>
            }
          >
            <div className="mb-5 space-y-3">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search bookings"
                  placeholder="Search customer, package or manager…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                />
              </div>
              <div className="flex flex-wrap gap-2">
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
            </div>

            {filteredBookings.length === 0 ? (
              <EmptyState
                icon={CalendarRange}
                title={
                  bookings.length === 0
                    ? "No bookings on the platform yet"
                    : "No bookings match your filters"
                }
                description={
                  bookings.length === 0
                    ? "Once customers send booking requests, every request will be visible here for auditing."
                    : "Try a different status, search term or clear the filters."
                }
                action={
                  bookings.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter("All");
                        setSearch("");
                      }}
                      className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink transition hover:border-saffron/40"
                    >
                      Clear filters
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Customer</Th>
                    <Th>Package</Th>
                    <Th>Manager</Th>
                    <Th>Event</Th>
                    <Th>Guests</Th>
                    <Th>Total</Th>
                    <Th>Status</Th>
                    <Th>Payment</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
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
                        <p className="font-medium text-ink">
                          {booking.managerBusinessName || booking.managerName || "—"}
                        </p>
                        {booking.managerName && booking.managerBusinessName ? (
                          <p className="text-xs text-ink-muted">{booking.managerName}</p>
                        ) : null}
                      </Td>
                      <Td>
                        <p className="whitespace-nowrap text-ink-soft">
                          {formatDate(booking.eventDate)}
                        </p>
                        <p className="max-w-[12rem] truncate text-xs text-ink-muted">
                          {booking.location}
                        </p>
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
                        <BookingStatusBadge status={booking.status} />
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
        </div>
      )}
    </>
  );
}
