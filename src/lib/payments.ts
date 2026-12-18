import { api, type QueryParams } from "@/lib/api-client";
import type { Booking } from "@/lib/bookings";

export const TRANSACTION_STATUSES = [
  "Pending",
  "Succeeded",
  "Failed",
  "Refunded",
] as const;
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
  paidAt?: string;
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
  paidAt?: string;
}

export interface ManagerPaymentsResponse {
  transactions: Transaction[];
  totalRevenueReceived: number;
  successfulTransactions: number;
  pendingPayments: number;
  pendingPaymentsAmount: number;
  completedAwaitingPayment: number;
  completedAwaitingPaymentAmount: number;
  awaitingPaymentBookings: Booking[];
}

export interface AdminPaymentsResponse {
  transactions: Transaction[];
  completedUnpaidBookings: Booking[];
  awaitingPaymentBookings: Booking[];
  totalRevenueReceived: number;
  successfulTransactions: number;
  pendingPayments: number;
  pendingPaymentsAmount: number;
  completedAwaitingPayment: number;
  completedAwaitingPaymentAmount: number;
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

export function fetchManagerPayments(
  signal?: AbortSignal
): Promise<ManagerPaymentsResponse> {
  return api.get<ManagerPaymentsResponse>("/payments/manager", undefined, signal);
}

export function fetchAllTransactions(
  status?: string,
  signal?: AbortSignal
): Promise<Transaction[]> {
  return api.get<Transaction[]>("/payments/admin/history", { status }, signal);
}

export function fetchAdminPayments(
  query: { status?: string } = {},
  signal?: AbortSignal
): Promise<AdminPaymentsResponse> {
  return api.get<AdminPaymentsResponse>(
    "/payments/admin",
    query as QueryParams,
    signal
  );
}

export function createCheckoutSession(
  bookingId: string
): Promise<CheckoutSessionResponse> {
  return api.post<CheckoutSessionResponse>("/payments/create-checkout-session", {
    bookingId,
  });
}

export function verifySession(
  bookingId: string,
  sessionId: string
): Promise<VerifyPaymentResponse> {
  return api.post<VerifyPaymentResponse>("/payments/verify-session", {
    bookingId,
    sessionId,
  });
}

export function verifyPayment(
  bookingId: string,
  sessionId: string
): Promise<VerifyPaymentResponse> {
  return verifySession(bookingId, sessionId);
}
