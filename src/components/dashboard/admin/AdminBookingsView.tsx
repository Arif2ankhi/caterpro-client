"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarRange,
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  Search,
  UserCheck,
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
import { fetchAdminManagers, type AdminManager } from "@/lib/admin";
import {
  BOOKING_STATUSES,
  PAYMENT_STATUSES,
  assignManager,
  fetchAdminBookings,
  type Booking,
} from "@/lib/bookings";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";

const statusFilters = ["All", ...BOOKING_STATUSES] as const;

export function AdminBookingsView() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<AdminManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [managerFilter, setManagerFilter] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [assigningId, setAssigningId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetchAdminBookings({}, controller.signal),
      fetchAdminManagers(controller.signal),
    ])
      .then(([bookingData, managerData]) => {
        setBookings(bookingData);
        setManagers(managerData);
      })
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
    const unassigned = bookings.filter((b) => !b.managerId).length;
    return { pending, active, completed, unassigned };
  }, [bookings]);

  const activeManagers = useMemo(
    () => managers.filter((manager) => manager.status?.toLowerCase() === "active"),
    [managers]
  );

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (statusFilter !== "All" && booking.status !== statusFilter) return false;
      if (paymentFilter !== "All" && booking.paymentStatus !== paymentFilter) {
        return false;
      }
      if (managerFilter !== "All" && booking.managerId !== managerFilter) {
        return false;
      }
      if (dateFilter) {
        const eventDay = new Date(booking.eventDate).toISOString().slice(0, 10);
        if (eventDay !== dateFilter) return false;
      }
      if (!term) return true;
      return (
        (booking.customerName || "").toLowerCase().includes(term) ||
        (booking.customerEmail || "").toLowerCase().includes(term) ||
        booking.packageSnapshot.name.toLowerCase().includes(term) ||
        (booking.managerName || "").toLowerCase().includes(term) ||
        (booking.managerBusinessName || "").toLowerCase().includes(term)
      );
    });
  }, [bookings, statusFilter, paymentFilter, managerFilter, dateFilter, search]);

  async function handleAssignManager(booking: Booking, managerId: string) {
    if (!managerId || assigningId || managerId === booking.managerId) return;
    setAssigningId(booking._id);
    try {
      const updated = await assignManager(booking._id, managerId);
      setBookings((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
      toast({
        variant: "success",
        title: booking.managerId ? "Manager reassigned" : "Manager assigned",
        description: `${updated.managerName || "The selected manager"} now owns the booking for ${updated.packageSnapshot.name}.`,
      });
      try {
        const refreshed = await fetchAdminBookings({});
        setBookings(refreshed);
      } catch {
        // The optimistic row update above already reflects the change.
      }
    } catch (caught) {
      toast({
        variant: "error",
        title: "Could not assign manager",
        description:
          caught instanceof Error ? caught.message : "Please try again in a moment.",
      });
    } finally {
      setAssigningId(null);
    }
  }

  function clearFilters() {
    setStatusFilter("All");
    setPaymentFilter("All");
    setManagerFilter("All");
    setDateFilter("");
    setSearch("");
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage Bookings"
        title={
          <>
            Every booking, <span className="italic text-saffron">full visibility.</span>
          </>
        }
        subtitle="Audit all catering requests, confirmed events, cancellations and payment statuses across the platform. Admins can assign unassigned bookings to a manager; totals and payment statuses remain server-controlled."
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
              hint={`${stats.unassigned} unassigned · ${stats.pending} pending`}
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
              <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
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
                <select
                  aria-label="Filter by payment status"
                  value={paymentFilter}
                  onChange={(event) => setPaymentFilter(event.target.value)}
                  className="h-10 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                >
                  <option value="All">All payment statuses</option>
                  {PAYMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by manager"
                  value={managerFilter}
                  onChange={(event) => setManagerFilter(event.target.value)}
                  className="h-10 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                >
                  <option value="All">All managers</option>
                  {managers.map((manager) => (
                    <option key={manager._id} value={manager._id}>
                      {manager.name || manager.email}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  aria-label="Filter by event date"
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                  className="h-10 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/15"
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
                      onClick={clearFilters}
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
                  {filteredBookings.map((booking) => {
                    const isPending = booking.status === "Pending";
                    const isAssigning = assigningId === booking._id;
                    const currentManagerInList = activeManagers.some(
                      (manager) => manager._id === booking.managerId
                    );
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
                          {isPending ? (
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-2">
                                <select
                                  aria-label={`Assign manager for ${booking.customerName || "booking"}`}
                                  value={booking.managerId || ""}
                                  disabled={isAssigning || activeManagers.length === 0}
                                  onChange={(event) =>
                                    handleAssignManager(booking, event.target.value)
                                  }
                                  className="h-9 max-w-[12rem] rounded-full border border-saffron/40 bg-saffron-tint px-3 text-xs font-semibold text-ink outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/15 disabled:opacity-60"
                                >
                                  {activeManagers.length === 0 ? (
                                    <option value="">No active managers</option>
                                  ) : null}
                                  {!booking.managerId && activeManagers.length > 0 ? (
                                    <option value="" disabled>
                                      Assign manager…
                                    </option>
                                  ) : null}
                                  {booking.managerId && !currentManagerInList ? (
                                    <option value={booking.managerId}>
                                      {booking.managerName || "Current manager"}
                                    </option>
                                  ) : null}
                                  {activeManagers.map((manager) => (
                                    <option key={manager._id} value={manager._id}>
                                      {manager.name || manager.email}
                                    </option>
                                  ))}
                                </select>
                                {isAssigning ? (
                                  <Loader2
                                    className="size-4 animate-spin text-saffron-accent"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <UserCheck
                                    className="size-4 text-saffron-accent"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <p className="text-xs text-ink-muted">
                                {booking.managerId ? "Reassign while pending" : "Assign a manager"}
                              </p>
                            </div>
                          ) : (
                            <>
                              <p className="font-medium text-ink">
                                {booking.managerBusinessName ||
                                  booking.managerName ||
                                  "—"}
                              </p>
                              {booking.managerName && booking.managerBusinessName ? (
                                <p className="text-xs text-ink-muted">
                                  {booking.managerName}
                                </p>
                              ) : null}
                            </>
                          )}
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
