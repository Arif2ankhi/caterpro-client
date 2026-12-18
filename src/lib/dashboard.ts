import { api } from "@/lib/api-client";

export interface ManagerDashboardStats {
  totalPackages: number;
  totalBookingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalRevenue: number;
  completedAwaitingPayment: number;
  successfulTransactions: number;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  totalCompletedEvents: number;
  totalRevenueReceived: number;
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
