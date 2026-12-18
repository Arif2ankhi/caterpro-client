"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { ApiClientError } from "@/lib/api-client";
import { createBooking } from "@/lib/bookings";
import { formatBDT, formatNumber } from "@/lib/format";
import type { PackageDetails } from "@/lib/packages";

interface BookingRequestModalProps {
  open: boolean;
  onClose: () => void;
  pkg: PackageDetails;
}

const labelClass = "text-xs font-bold uppercase tracking-[0.14em] text-ink-soft";
const inputBase =
  "mt-2 h-12 w-full rounded-2xl border bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15";
const errorText = "mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600";

const EVENT_TYPES = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Outdoor",
  "Family Gathering",
  "Other Celebration",
];

export function BookingRequestModal({ open, onClose, pkg }: BookingRequestModalProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [eventType, setEventType] = useState("Wedding");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(pkg.minGuests));
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEventType("Wedding");
    setEventDate("");
    setLocation("");
    setGuestCount(String(pkg.minGuests));
    setSpecialInstructions("");
    setError(null);
    setFieldErrors({});
  }, [open, pkg.minGuests]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const guests = Number(guestCount);
  const validGuests =
    guestCount.trim() !== "" && Number.isFinite(guests) && Math.round(guests) === guests;
  const estimate = validGuests ? Math.max(0, guests) * pkg.pricePerPerson : 0;
  const today = new Date().toISOString().slice(0, 10);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!eventType.trim()) next.eventType = "Choose an event type";
    if (!eventDate) next.eventDate = "Choose your event date";
    if (!location.trim()) next.location = "Event location is required";
    if (!validGuests || guests < 1) {
      next.guestCount = "Enter a whole number of guests";
    } else if (guests < pkg.minGuests) {
      next.guestCount = `This package requires at least ${pkg.minGuests} guests`;
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !validate()) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const created = await createBooking({
        packageId: pkg._id,
        eventType: eventType.trim(),
        eventDate,
        location: location.trim(),
        guestCount: guests,
        ...(specialInstructions.trim()
          ? { specialInstructions: specialInstructions.trim() }
          : {}),
      });
      toast({
        variant: "success",
        title: "Booking request sent",
        description: `Your request for ${pkg.name} is pending the caterer's confirmation. No payment is due yet.`,
      });
      onClose();
      router.push(`/dashboard/customer/bookings/${created._id}`);
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) {
        toast({
          variant: "info",
          title: "Please sign in to book",
          description: "Sign in with a customer account to send this booking request.",
        });
        onClose();
        router.push("/login");
        return;
      }
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not send your booking request. Please try again.";
      setError(message);
      toast({ variant: "error", title: "Booking request failed", description: message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-night/60 px-4 py-8 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-request-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-[1.75rem] border border-line bg-cream p-6 shadow-warm-lg sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
              Booking request
            </span>
            <h2
              id="booking-request-title"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              Request {pkg.name}
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              No advance payment. Your request starts as Pending until the caterer confirms.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close booking request dialog"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink disabled:opacity-60"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bookingEventType" className={labelClass}>
                Event Type
              </label>
              <select
                id="bookingEventType"
                value={eventType}
                onChange={(event) => setEventType(event.target.value)}
                className={inputBase}
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bookingEventDate" className={labelClass}>
                Event Date
              </label>
              <div className="relative">
                <CalendarDays
                  className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="bookingEventDate"
                  type="date"
                  min={today}
                  value={eventDate}
                  onChange={(event) => setEventDate(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.eventDate)}
                  className={`${inputBase} pl-11 ${
                    fieldErrors.eventDate ? "border-red-300" : "border-line"
                  }`}
                />
              </div>
              {fieldErrors.eventDate ? (
                <p role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.eventDate}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bookingLocation" className={labelClass}>
                Event Location
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="bookingLocation"
                  type="text"
                  placeholder="e.g. Gulshan Community Hall, Dhaka"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.location)}
                  className={`${inputBase} pl-11 ${
                    fieldErrors.location ? "border-red-300" : "border-line"
                  }`}
                />
              </div>
              {fieldErrors.location ? (
                <p role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.location}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="bookingGuests" className={labelClass}>
                Guest Count (min. {pkg.minGuests})
              </label>
              <div className="relative">
                <Users
                  className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="bookingGuests"
                  type="number"
                  min={pkg.minGuests}
                  step={1}
                  inputMode="numeric"
                  value={guestCount}
                  onChange={(event) => setGuestCount(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.guestCount)}
                  className={`${inputBase} pl-11 ${
                    fieldErrors.guestCount ? "border-red-300" : "border-line"
                  }`}
                />
              </div>
              {fieldErrors.guestCount ? (
                <p role="alert" className={errorText}>
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  {fieldErrors.guestCount}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="bookingInstructions" className={labelClass}>
              Special Instructions <span className="font-medium normal-case text-ink-muted">(optional)</span>
            </label>
            <textarea
              id="bookingInstructions"
              rows={3}
              placeholder="Dietary preferences, serving time, venue access notes…"
              value={specialInstructions}
              onChange={(event) => setSpecialInstructions(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
            />
          </div>

          <div className="rounded-2xl border border-saffron/25 bg-saffron-tint p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-saffron-accent">
                Estimated Total
              </p>
              <p className="font-display text-2xl font-semibold text-ink">
                {formatBDT(estimate)}
              </p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {validGuests
                ? `${formatNumber(guests)} guests × ${formatBDT(pkg.pricePerPerson)} per person.`
                : "Enter a guest count to preview the total."}{" "}
              The final total is calculated and stored securely by CaterPro.
            </p>
            <p className="mt-2 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-ink-muted">
              <Clock className="mt-0.5 size-3.5 shrink-0 text-saffron-accent" aria-hidden="true" />
              Full payment unlocks only after the event is marked Completed.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center rounded-2xl border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/40 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-saffron px-6 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Sending request…
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Send Booking Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
