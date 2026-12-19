"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { XCircle, RotateCcw } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-9 h-9 text-[#D97706]" />
        </div>
        <h1 className="text-3xl font-serif text-[#1C1917] mb-2">Payment Cancelled</h1>
        <p className="text-sm text-stone-600 mb-6">
          Your payment was not completed and no charge was made. Your booking is still marked as Completed and Unpaid.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          {bookingId && (
            <Link
              href={`/dashboard/customer/bookings/${bookingId}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-medium hover:bg-amber-700 transition"
            >
              <RotateCcw className="w-4 h-4" /> Retry Payment
            </Link>
          )}
          <Link
            href="/dashboard/customer/bookings"
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-stone-300 text-[#1C1917] text-sm font-medium hover:bg-stone-50 transition"
          >
            My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAF9]" />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
