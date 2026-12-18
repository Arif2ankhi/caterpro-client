import { api } from "@/lib/api-client";
import type { Booking } from "@/lib/bookings";

export const TRANSACTION_STATUSES = ["Pending", "Paid", "Failed", "Refunded"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export interface Transaction {
  _id: string;
  bookingId: string;
  packageName?: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  managerId: string;
  managerName?: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  stripeSessionId: string;
  transactionId: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface CheckoutSessionResponse {
  url: string;
  sessionId: string;
}

export interface VerifyPaymentResponse {
  bookingId: string;
  paymentStatus: "Paid";
  transactionId: string;
}

export interface CustomerBookingPayment extends Booking {
  transaction?: Transaction | null;
}

export function fetchMyTransactions(signal?: AbortSignal): Promise<Transaction[]> {
  return api.get<Transaction[]>("/payments/history", undefined, signal);
}

export function fetchManagerTransactions(signal?: AbortSignal): Promise<Transaction[]> {
  return api.get<Transaction[]>("/payments/manager/history", undefined, signal);
}

export function fetchAllTransactions(
  status?: string,
  signal?: AbortSignal
): Promise<Transaction[]> {
  return api.get<Transaction[]>("/payments/admin/history", { status }, signal);
}

export function createCheckoutSession(
  bookingId: string
): Promise<CheckoutSessionResponse> {
  return api.post<CheckoutSessionResponse>("/payments/create-checkout-session", {
    bookingId,
  });
}

export function verifyPayment(
  bookingId: string,
  sessionId: string
): Promise<VerifyPaymentResponse> {
  return api.post<VerifyPaymentResponse>("/payments/verify", {
    bookingId,
    sessionId,
  });
}
