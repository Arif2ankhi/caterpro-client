"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Download, Printer, X } from "lucide-react";
import type { Booking } from "@/lib/bookings";
import type { Transaction } from "@/lib/payments";
import { formatBDT, formatDate, formatDateTime, formatEventDate } from "@/lib/format";

const PRINT_STYLES = `
@media print {
  @page { margin: 14mm; }
  body { background: #ffffff !important; }
  body * { visibility: hidden !important; }
  #caterpro-booking-print, #caterpro-booking-print * { visibility: visible !important; }
  #caterpro-booking-print {
    position: fixed !important;
    inset: 0 !important;
    width: 100% !important;
    max-width: none !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: #ffffff !important;
    color: #1c1917 !important;
  }
  .booking-print-hide { display: none !important; }
}
`;

function formatTransactionId(transaction: Transaction | null): string {
  return transaction?.transactionId || "—";
}

export function BookingSummaryPrintModal({
  open,
  booking,
  transaction,
  onClose,
}: {
  open: boolean;
  booking: Booking;
  transaction: Transaction | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const snapshot = booking.packageSnapshot;
  const isPaid = booking.paymentStatus === "Paid";
  const documentLabel = isPaid ? "Booking Invoice" : "Booking Quotation";
  const issuedAt = new Date();
  const docNumber = `CP-${booking._id.slice(-6).toUpperCase()}`;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-night/60 p-4 backdrop-blur-sm sm:p-8">
      <style>{PRINT_STYLES}</style>
      <div className="relative my-auto w-full max-w-3xl">
        <div className="booking-print-hide mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-card">
          <div>
            <p className="text-sm font-semibold text-ink">Booking Summary</p>
            <p className="text-xs text-ink-muted">
              Choose “Save as PDF” in the print dialog to download.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-4 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark"
            >
              <Download className="size-4" aria-hidden="true" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking summary"
              className="grid size-10 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/50 hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <article
          id="caterpro-booking-print"
          className="rounded-2xl border border-line bg-white p-6 text-stone-900 shadow-warm-lg sm:p-8"
        >
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-amber-600 text-sm font-bold text-white">
                  C
                </span>
                <div>
                  <p className="font-display text-xl font-semibold tracking-tight text-stone-900">
                    CaterPro
                  </p>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-amber-700">
                    Catering &amp; Event Services
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-amber-700">
                {documentLabel}
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-stone-900">
                {docNumber}
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Issued {formatDate(issuedAt)}
              </p>
            </div>
          </header>

          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Customer Details
              </p>
              <p className="mt-2 text-sm font-semibold text-stone-900">
                {booking.customerName || "Customer"}
              </p>
              <p className="text-xs text-stone-600">
                {booking.customerEmail || "Email not provided"}
              </p>
              <p className="mt-1 text-xs text-stone-600">
                Customer ID: <span className="font-mono">{booking.customerId.slice(-8)}</span>
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Catering Partner
              </p>
              <p className="mt-2 text-sm font-semibold text-stone-900">
                {booking.managerBusinessName || "CaterPro Partner Kitchen"}
              </p>
              <p className="text-xs text-stone-600">
                {booking.managerName || "Assigned CaterPro manager"}
              </p>
            </div>
          </section>

          <section className="mt-5 grid gap-4 rounded-xl border border-stone-200 p-4 sm:grid-cols-3">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Event Date
              </p>
              <p className="mt-1.5 text-sm font-semibold text-stone-900">
                {formatEventDate(booking.eventDate)}
              </p>
            </div>
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Event Type &amp; Guests
              </p>
              <p className="mt-1.5 text-sm font-semibold text-stone-900">
                {booking.eventType} · {booking.guestCount} guests
              </p>
            </div>
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Location
              </p>
              <p className="mt-1.5 text-sm font-semibold text-stone-900">
                {booking.location}
              </p>
            </div>
            {booking.specialInstructions ? (
              <div className="sm:col-span-3">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Special Instructions
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                  {booking.specialInstructions}
                </p>
              </div>
            ) : null}
          </section>

          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-stone-900">
              Package &amp; Menu
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Snapshot preserved at the time of booking.
            </p>
            <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-stone-100 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-stone-600">
                  <tr>
                    <th className="px-4 py-2.5">Package</th>
                    <th className="px-4 py-2.5 text-right">Price / Person</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-stone-900">{snapshot.name}</p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {snapshot.menuItems.length} dish
                        {snapshot.menuItems.length === 1 ? "" : "es"} included
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-stone-900">
                      {formatBDT(snapshot.pricePerPerson)}
                    </td>
                  </tr>
                </tbody>
              </table>
              {snapshot.menuItems.length > 0 ? (
                <div className="border-t border-stone-200 bg-stone-50 px-4 py-3">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                    Menu Items
                  </p>
                  <ul className="mt-2 grid gap-1 text-xs text-stone-700 sm:grid-cols-2">
                    {snapshot.menuItems.map((item, index) => (
                      <li key={`${item.name}-${index}`} className="flex items-start gap-1.5">
                        <span className="mt-1 size-1.5 shrink-0 rounded-full bg-amber-600" />
                        <span>
                          {item.name}
                          {item.category ? (
                            <span className="text-stone-500"> · {item.category}</span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>

          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-stone-900">
              Price Breakdown
            </h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
              <dl className="divide-y divide-stone-200 text-sm">
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-stone-600">Price per person</dt>
                  <dd className="font-medium text-stone-900">
                    {formatBDT(snapshot.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-stone-600">Guest count</dt>
                  <dd className="font-medium text-stone-900">{booking.guestCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 bg-amber-50 px-4 py-3">
                  <dt className="font-semibold text-stone-900">
                    Total (server-calculated)
                  </dt>
                  <dd className="font-display text-lg font-semibold text-amber-700">
                    {formatBDT(booking.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>
            <p className="mt-2 text-[0.68rem] leading-relaxed text-stone-500">
              Total = price per person × guest count, computed and stored by CaterPro on the
              server. No advance or partial payments — full payment unlocks only after the
              event is marked Completed.
            </p>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Booking Status
              </p>
              <p className="mt-1.5 text-sm font-semibold text-stone-900">{booking.status}</p>
              <p className="mt-1 text-xs text-stone-600">
                Requested on {formatDateTime(booking.createdAt)}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-stone-500">
                Payment
              </p>
              <p className="mt-1.5 text-sm font-semibold text-stone-900">
                {booking.paymentStatus}
              </p>
              {isPaid ? (
                <>
                  <p className="mt-1 text-xs text-stone-600">
                    Paid on {formatDateTime(booking.paidAt ?? transaction?.paidAt)}
                  </p>
                  <p className="mt-1 break-all font-mono text-[0.7rem] text-stone-600">
                    Transaction ID: {formatTransactionId(transaction)}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-xs text-stone-600">
                  No verified payment recorded yet.
                </p>
              )}
            </div>
          </section>

          <footer className="mt-7 border-t border-stone-200 pt-4 text-[0.68rem] leading-relaxed text-stone-500">
            <p>
              This document is a system-generated summary from CaterPro. Payment status is
              authoritative only after Stripe verification on the server.
            </p>
            <p className="mt-1">
              Booking reference: <span className="font-mono">{booking._id}</span>
            </p>
          </footer>
        </article>

        <div className="booking-print-hide mt-3 flex justify-center sm:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark"
          >
            <Printer className="size-4" aria-hidden="true" />
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
