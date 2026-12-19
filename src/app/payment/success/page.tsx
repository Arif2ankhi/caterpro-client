"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Copy, Check, AlertCircle, Loader2, ArrowRight } from "lucide-react";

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
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payments/verify-session`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ sessionId, bookingId }),
          }
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "Could not verify payment.");
        }

        setReceipt(data.data || data);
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
      <div className="min-h-screen bg-[#FAFAF9] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-[#D97706] animate-spin mb-4" />
        <h2 className="text-xl font-serif text-[#1C1917]">Verifying your payment...</h2>
        <p className="text-sm text-stone-500 mt-1">Please wait while we confirm with Stripe.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-serif text-[#1C1917] mb-2">Verification Failed</h1>
          <p className="text-sm text-stone-600 mb-6">{error}</p>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#D97706] text-white font-medium hover:bg-amber-700 transition"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="bg-emerald-50/70 border-b border-emerald-100 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-serif text-[#1C1917]">Payment Successful!</h1>
          <p className="text-sm text-stone-600 mt-1">
            Thank you for choosing CaterPro. Your booking is now marked as paid.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-stone-500">Status</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
              PAID
            </span>
          </div>

          {receipt?.customerName && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Customer Name</span>
              <span className="font-medium text-[#1C1917]">{receipt.customerName}</span>
            </div>
          )}

          {receipt?.customerEmail && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Email</span>
              <span className="font-medium text-[#1C1917]">{receipt.customerEmail}</span>
            </div>
          )}

          {receipt?.packageName && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Package</span>
              <span className="font-medium text-[#1C1917]">{receipt.packageName}</span>
            </div>
          )}

          {receipt?.guestCount && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Guests</span>
              <span className="font-medium text-[#1C1917]">{receipt.guestCount}</span>
            </div>
          )}

          {receipt?.eventDate && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Event Date</span>
              <span className="font-medium text-[#1C1917]">
                {new Date(receipt.eventDate).toLocaleDateString()}
              </span>
            </div>
          )}

          {receipt?.transactionId && (
            <div className="flex items-center justify-between text-sm gap-2 pt-2 border-t border-stone-100">
              <span className="text-stone-500 shrink-0">Transaction ID</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-xs text-[#1C1917] truncate">
                  {receipt.transactionId}
                </span>
                <button
                  onClick={handleCopy}
                  className="p-1 rounded hover:bg-stone-100 text-stone-500 transition"
                  title="Copy Transaction ID"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-stone-200">
            <span className="text-sm font-medium text-stone-700">Total Paid</span>
            <span className="text-xl font-bold text-[#D97706]">
              BDT {Number(receipt?.amount || 0).toLocaleString()}
            </span>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <Link
              href={bookingId ? `/dashboard/customer/bookings/${bookingId}` : "/dashboard/customer/bookings"}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-medium hover:bg-amber-700 transition"
            >
              View Booking Details <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/customer/bookings"
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-stone-300 text-[#1C1917] text-sm font-medium hover:bg-stone-50 transition"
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
        <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#D97706] animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
