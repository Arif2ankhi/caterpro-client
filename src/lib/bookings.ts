import { api, type QueryParams } from "@/lib/api-client";
import type { PackageMenuItem } from "@/lib/packages";

export const BOOKING_STATUSES = [
  "Pending",
  "Rejected",
  "Cancelled",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "Unpaid",
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface BookingPackageSnapshot {
  name: string;
  image?: string;
  pricePerPerson: number;
  minGuests?: number;
  menuItems: PackageMenuItem[];
}

export interface Booking {
  _id: string;
  customerId: string;
  managerId: string;
  customerName?: string;
  customerEmail?: string;
  managerName?: string;
  managerBusinessName?: string;
  packageId: string;
  packageSnapshot: BookingPackageSnapshot;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingPayload {
  packageId: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions?: string;
}

export type BookingListQuery = {
  status?: string;
  paymentStatus?: string;
  managerId?: string;
  customerId?: string;
  search?: string;
  date?: string;
};

export function fetchMyBookings(signal?: AbortSignal): Promise<Booking[]> {
  return api.get<Booking[]>("/bookings/mine", undefined, signal);
}

export function fetchManagerBookings(
  status?: string,
  signal?: AbortSignal
): Promise<Booking[]> {
  return api.get<Booking[]>("/bookings/manager", { status }, signal);
}

export function fetchAllBookings(
  query: BookingListQuery = {},
  signal?: AbortSignal
): Promise<Booking[]> {
  return api.get<Booking[]>("/bookings", query as QueryParams, signal);
}

export function fetchAdminBookings(
  query: BookingListQuery = {},
  signal?: AbortSignal
): Promise<Booking[]> {
  return api.get<Booking[]>("/bookings/admin", query as QueryParams, signal);
}

export function fetchBookingById(
  id: string,
  signal?: AbortSignal
): Promise<Booking> {
  return api.get<Booking>(`/bookings/${encodeURIComponent(id)}`, undefined, signal);
}

export function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  return api.post<Booking>("/bookings", payload);
}

export function cancelBooking(id: string): Promise<Booking> {
  return api.patch<Booking>(`/bookings/${encodeURIComponent(id)}/cancel`);
}

export function decideBooking(
  id: string,
  decision: "accept" | "reject"
): Promise<Booking> {
  return api.patch<Booking>(`/bookings/${encodeURIComponent(id)}/decision`, {
    decision,
  });
}

export async function acceptBooking(id: string): Promise<Booking> {
  return decideBooking(id, "accept");
}

export async function rejectBooking(id: string): Promise<Booking> {
  return decideBooking(id, "reject");
}

export function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking> {
  return api.patch<Booking>(`/bookings/${encodeURIComponent(id)}/status`, { status });
}

export function assignManager(id: string, managerId: string): Promise<Booking> {
  return api.patch<Booking>(
    `/bookings/${encodeURIComponent(id)}/assign-manager`,
    { managerId }
  );
}

export const NEXT_EVENT_STATUS: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};
