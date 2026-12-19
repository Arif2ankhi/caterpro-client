"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  X,
} from "lucide-react";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadges";
import type { Booking } from "@/lib/bookings";
import { formatBDT, formatNumber } from "@/lib/format";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toDateKey(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function statusDotClass(status: string): string {
  switch (status) {
    case "Confirmed":
      return "bg-sky-500";
    case "Preparation":
      return "bg-saffron";
    case "In Progress":
      return "bg-violet-500";
    case "Completed":
      return "bg-emerald-500";
    default:
      return "bg-stone-400";
  }
}

export function ManagerEventsCalendar({ events }: { events: Booking[] }) {
  const today = new Date();
  const [visibleYear, setVisibleYear] = useState(today.getFullYear());
  const [visibleMonth, setVisibleMonth] = useState(today.getMonth());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const booking of events) {
      const key = toDateKey(booking.eventDate);
      const list = map.get(key);
      if (list) list.push(booking);
      else map.set(key, [booking]);
    }
    return map;
  }, [events]);

  const selectedBooking = useMemo(
    () => events.find((booking) => booking._id === selectedId) ?? null,
    [events, selectedId]
  );

  const cells = useMemo(() => {
    const firstDay = new Date(visibleYear, visibleMonth, 1).getDay();
    const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
    const items: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < firstDay; i += 1) {
      items.push({ date: null, key: `blank-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(visibleYear, visibleMonth, day);
      items.push({ date, key: toDateKey(date) });
    }
    while (items.length % 7 !== 0) {
      items.push({ date: null, key: `trail-${items.length}` });
    }
    return items;
  }, [visibleYear, visibleMonth]);

  function changeMonth(delta: number) {
    const next = new Date(visibleYear, visibleMonth + delta, 1);
    setVisibleYear(next.getFullYear());
    setVisibleMonth(next.getMonth());
  }

  function goToToday() {
    const now = new Date();
    setVisibleYear(now.getFullYear());
    setVisibleMonth(now.getMonth());
  }

  const todayKey = toDateKey(today);
  const monthEventCount = events.filter((booking) => {
    const date = new Date(booking.eventDate);
    return (
      date.getFullYear() === visibleYear && date.getMonth() === visibleMonth
    );
  }).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="grid size-9 place-items-center rounded-xl border border-line bg-surface text-ink-soft transition hover:border-saffron/50 hover:text-ink"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <p className="min-w-[9.5rem] text-center font-display text-lg font-semibold tracking-tight text-ink">
            {MONTH_NAMES[visibleMonth]} {visibleYear}
          </p>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="grid size-9 place-items-center rounded-xl border border-line bg-surface text-ink-soft transition hover:border-saffron/50 hover:text-ink"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft">
            <CalendarDays className="size-3.5 text-saffron-accent" aria-hidden="true" />
            {formatNumber(monthEventCount)} event{monthEventCount === 1 ? "" : "s"} this month
          </span>
          <button
            type="button"
            onClick={goToToday}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-saffron/50 hover:text-ink"
          >
            Today
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-cream/40 p-2 sm:p-3">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 gap-1.5 pb-2">
            {WEEKDAYS.map((day) => (
              <p
                key={day}
                className="px-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted"
              >
                {day}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell) => {
              if (!cell.date) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[96px] rounded-xl bg-transparent sm:min-h-[116px]"
                  />
                );
              }
              const key = toDateKey(cell.date);
              const dayEvents = eventsByDate.get(key) ?? [];
              const isToday = key === todayKey;
              return (
                <div
                  key={cell.key}
                  className={`min-h-[96px] rounded-xl border p-1.5 sm:min-h-[116px] ${
                    isToday
                      ? "border-saffron bg-saffron-tint"
                      : "border-line bg-surface"
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <span
                      className={`text-xs font-semibold ${
                        isToday ? "text-saffron-accent" : "text-ink-soft"
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {dayEvents.length > 0 ? (
                      <span className="rounded-full bg-saffron-soft px-1.5 py-0.5 text-[0.58rem] font-bold text-saffron-accent">
                        {dayEvents.length}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 2).map((booking) => (
                      <button
                        key={booking._id}
                        type="button"
                        onClick={() => setSelectedId(booking._id)}
                        title={`${booking.customerName || "Customer"} — ${booking.packageSnapshot.name}`}
                        className={`flex w-full items-center gap-1.5 rounded-lg border px-1.5 py-1 text-left text-[0.65rem] font-semibold transition ${
                          selectedId === booking._id
                            ? "border-saffron bg-saffron text-white"
                            : "border-line bg-cream/70 text-ink hover:border-saffron/50"
                        }`}
                      >
                        <span
                          className={`size-1.5 shrink-0 rounded-full ${statusDotClass(booking.status)}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {booking.customerName || booking.packageSnapshot.name}
                        </span>
                      </button>
                    ))}
                    {dayEvents.length > 2 ? (
                      <p className="px-1 text-[0.6rem] font-semibold text-ink-muted">
                        +{dayEvents.length - 2} more
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedBooking ? (
        <div className="rounded-2xl border border-saffron/30 bg-gradient-to-br from-saffron-tint via-surface to-cream p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-saffron-accent">
                Event details
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
                {selectedBooking.packageSnapshot.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close event details"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/50 hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-line bg-surface/80 p-3">
              <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Customer
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {selectedBooking.customerName || "Customer"}
              </dd>
              <dd className="text-xs text-ink-muted">
                {selectedBooking.customerEmail || selectedBooking.eventType}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface/80 p-3">
              <dt className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                <CalendarDays className="size-3 text-saffron-accent" aria-hidden="true" />
                Event
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {new Date(selectedBooking.eventDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </dd>
              <dd className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-muted">
                <MapPin className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{selectedBooking.location}</span>
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface/80 p-3">
              <dt className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                <Users className="size-3 text-saffron-accent" aria-hidden="true" />
                Guests &amp; Total
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {formatNumber(selectedBooking.guestCount)} guests
              </dd>
              <dd className="text-xs font-semibold text-saffron-accent">
                {formatBDT(selectedBooking.totalAmount)}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface/80 p-3">
              <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Status
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                <BookingStatusBadge status={selectedBooking.status} />
                <PaymentStatusBadge status={selectedBooking.paymentStatus} />
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="text-xs text-ink-muted">
          Click any event on the calendar to view its details.
        </p>
      )}
    </div>
  );
}
