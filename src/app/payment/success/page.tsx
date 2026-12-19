"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Copy, Check, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { api } from "@/lib/api-client";

interface ReceiptData {
  transactionId?: string;
  sessionId?: string;
  bookingId?: string;
  customerName?: string;
  customerEmail?: string;
  packageName?: string;
  eventDate?: string;
  guestCount?: number;
  amount?: number;
  paidAt?: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const bookingId = searchParams.get("booking_id");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!sessionId || !bookingId) {
      setError("Missing payment session or booking details.");
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        const data = await api.post<ReceiptData>("/payments/verify-session", {
          sessionId,
          bookingId,
        });
        setReceipt(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Payment verification failed.");
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, bookingId]);

  const handleCopy = () => {
    if (!receipt?.transactionId) return;
    navigator.clipboard.writeText(receipt.transactionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-saffron animate-spin mb-4" />
        <h2 className="text-xl font-serif text-ink">Verifying your payment...</h2>
        <p className="text-sm text-ink-muted mt-1">Please wait while we confirm with Stripe.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface rounded-2xl border border-line p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-serif text-ink mb-2">Verification Failed</h1>
          <p className="text-sm text-ink-soft mb-6">{error}</p>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-saffron text-white font-medium hover:bg-saffron-dark transition"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">
        <div className="bg-emerald-50/70 border-b border-emerald-100 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-serif text-ink">Payment Successful!</h1>
          <p className="text-sm text-ink-soft mt-1">
            Thank you for choosing CaterPro. Your booking is now marked as paid.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-muted">Status</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
              PAID
            </span>
          </div>

          {receipt?.customerName && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Customer Name</span>
              <span className="font-medium text-ink">{receipt.customerName}</span>
            </div>
          )}

          {receipt?.customerEmail && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Email</span>
              <span className="font-medium text-ink">{receipt.customerEmail}</span>
            </div>
          )}

          {receipt?.packageName && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Package</span>
              <span className="font-medium text-ink">{receipt.packageName}</span>
            </div>
          )}

          {receipt?.guestCount && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Guests</span>
              <span className="font-medium text-ink">{receipt.guestCount}</span>
            </div>
          )}

          {receipt?.eventDate && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Event Date</span>
              <span className="font-medium text-ink">
                {new Date(receipt.eventDate).toLocaleDateString()}
              </span>
            </div>
          )}

          {receipt?.transactionId && (
            <div className="flex items-center justify-between text-sm gap-2 pt-2 border-t border-line">
              <span className="text-ink-muted shrink-0">Transaction ID</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-xs text-ink truncate">
                  {receipt.transactionId}
                </span>
                <button
                  onClick={handleCopy}
                  className="p-1 rounded hover:bg-cream-warm text-ink-muted transition"
                  title="Copy Transaction ID"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-line">
            <span className="text-sm font-medium text-ink">Total Paid</span>
            <span className="text-xl font-bold text-saffron">
              BDT {Number(receipt?.amount || 0).toLocaleString()}
            </span>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <Link
              href={bookingId ? `/dashboard/customer/bookings/${bookingId}` : "/dashboard/customer/bookings"}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-saffron text-white text-sm font-medium hover:bg-saffron-dark transition"
            >
              View Booking Details <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/customer/bookings"
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-line-strong text-ink text-sm font-medium hover:bg-cream transition"
            >
              My Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-saffron animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
