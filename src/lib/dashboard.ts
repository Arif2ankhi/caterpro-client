import { api } from "@/lib/api-client";

export interface MonthlyRevenuePoint {
  year: number;
  month: number;
  revenue: number;
  bookings: number;
}

export type AnalyticsBookingStatus =
  | "Pending"
  | "Rejected"
  | "Cancelled"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed";

export type AnalyticsPaymentStatus =
  | "Unpaid"
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded";

export interface StatusDistributionItem {
  status: AnalyticsBookingStatus;
  count: number;
}

export interface ManagerBookingCount {
  managerId: string;
  managerName?: string;
  managerEmail?: string;
  bookingCount: number;
  paidRevenue: number;
  completedCount: number;
}

export interface PopularPackageStat {
  packageId: string;
  packageName: string;
  category?: string;
  pricePerPerson?: number;
  bookings: number;
  revenue: number;
}

export interface AwaitingPaymentBooking {
  _id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  packageName?: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: AnalyticsBookingStatus;
  paymentStatus: AnalyticsPaymentStatus;
  createdAt: string;
}

export interface AwaitingPaymentSummary {
  count: number;
  totalAmount: number;
  bookings: AwaitingPaymentBooking[];
}

export interface BookingAnalytics {
  monthlyRevenue: MonthlyRevenuePoint[];
  statusDistribution: StatusDistributionItem[];
  bookingsPerManager: ManagerBookingCount[];
  popularPackages: PopularPackageStat[];
  completedAwaitingPayment: AwaitingPaymentSummary;
}

export interface ManagerDashboardStats {
  totalPackages: number;
  totalBookingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalRevenue: number;
  completedAwaitingPayment: number;
  successfulTransactions: number;
  analytics: BookingAnalytics;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  totalCompletedEvents: number;
  totalRevenueReceived: number;
  analytics: BookingAnalytics;
}

export function emptyBookingAnalytics(): BookingAnalytics {
  return {
    monthlyRevenue: [],
    statusDistribution: [],
    bookingsPerManager: [],
    popularPackages: [],
    completedAwaitingPayment: { count: 0, totalAmount: 0, bookings: [] },
  };
}

export function fetchManagerDashboard(
  signal?: AbortSignal
): Promise<ManagerDashboardStats> {
  return api.get<ManagerDashboardStats>("/dashboard/manager", undefined, signal);
}

export function fetchAdminDashboard(
  signal?: AbortSignal
): Promise<AdminDashboardStats> {
  return api.get<AdminDashboardStats>("/dashboard/admin", undefined, signal);
}
