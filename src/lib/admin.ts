import { api, type QueryParams } from "@/lib/api-client";
import type { Package } from "@/lib/packages";
import type { UserProfile } from "@/lib/profile";

export type AdminRole = "CUSTOMER" | "MANAGER" | "ADMIN";

export interface AdminUser extends UserProfile {
  role: AdminRole;
}

export interface AdminManager extends AdminUser {
  packageCount: number;
  activePackageCount: number;
  bookingCount: number;
  completedBookingCount: number;
  totalRevenue: number;
}

export interface AdminPackage extends Package {
  managerName?: string;
  managerBusinessName?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalCustomers: number;
  totalManagers: number;
  totalAdmins: number;
  activeUsers: number;
  totalPackages: number;
  activePackages: number;
  totalBookings: number;
  completedBookings: number;
  bookingsByStatus: Record<string, number>;
  awaitingPaymentCount: number;
  awaitingPaymentAmount: number;
  totalRevenue: number;
  paidTransactions: number;
  pendingTransactions: number;
  totalTransactions: number;
}

export interface AdminUserQuery {
  role?: string;
  status?: string;
  search?: string;
}

export function fetchAdminStats(signal?: AbortSignal): Promise<AdminStats> {
  return api.get<AdminStats>("/admin/stats", undefined, signal);
}

export function fetchAdminUsers(
  query: AdminUserQuery = {},
  signal?: AbortSignal
): Promise<AdminUser[]> {
  return api.get<AdminUser[]>("/admin/users", query as QueryParams, signal);
}

export function updateUserRole(id: string, role: AdminRole): Promise<AdminUser> {
  return api.patch<AdminUser>(`/admin/users/${encodeURIComponent(id)}/role`, { role });
}

export function updateUserStatus(
  id: string,
  status: "active" | "inactive"
): Promise<AdminUser> {
  return api.patch<AdminUser>(`/admin/users/${encodeURIComponent(id)}/status`, {
    status,
  });
}

export function fetchAdminManagers(signal?: AbortSignal): Promise<AdminManager[]> {
  return api.get<AdminManager[]>("/admin/managers", undefined, signal);
}

export function fetchAdminPackages(signal?: AbortSignal): Promise<AdminPackage[]> {
  return api.get<AdminPackage[]>("/admin/packages", undefined, signal);
}
