import { API_URL, api } from "@/lib/api-client";
import { fetchAllCategories } from "@/lib/categories";

export const PACKAGE_CATEGORIES = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Outdoor",
  "Family Gathering",
] as const;

export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number];

export async function fetchPackageCategories(
  signal?: AbortSignal
): Promise<string[]> {
  try {
    const records = await fetchAllCategories(signal);
    const merged = [...PACKAGE_CATEGORIES] as string[];
    const seen = new Set(merged);
    for (const record of records) {
      const name = record.name?.trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        merged.push(name);
      }
    }
    return merged;
  } catch {
    return [...PACKAGE_CATEGORIES];
  }
}

export type PackageSort = "newest" | "price_asc" | "price_desc";

export interface PackageMenuItem {
  name: string;
  description?: string;
  category?: string;
  image?: string;
}

export interface ManagerInfo {
  name?: string;
  businessName?: string;
  email?: string;
  phone?: string;
  description?: string;
  address?: string;
}

export interface Package {
  _id: string;
  image: string;
  name: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  isMostRequested: boolean;
  isAvailable: boolean;
  isDeleted: boolean;
  menuItems: PackageMenuItem[];
  additionalInfo?: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PackageDetails extends Package {
  managerInfo: ManagerInfo | null;
}

export interface PackageListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PackageListResponse {
  data: Package[];
  meta: PackageListMeta;
}

export interface PackageQuery {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: PackageSort;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface CreatePackagePayload {
  image: string;
  name: string;
  description: string;
  category: PackageCategory | string;
  pricePerPerson: number;
  minGuests: number;
  isMostRequested?: boolean;
  isAvailable?: boolean;
  menuItems?: PackageMenuItem[];
  additionalInfo?: string;
}

export type UpdatePackagePayload = Partial<CreatePackagePayload>;

interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  errors?: Array<{ path?: string; message?: string }>;
}

function apiErrorMessage(payload: ApiErrorPayload | null, status: number): string {
  if (payload?.errors?.length) {
    const details = payload.errors
      .map((issue) => issue.message)
      .filter(Boolean)
      .join(" ");
    if (details) return details;
  }
  return payload?.message || `Request failed with status ${status}`;
}

export async function fetchPackages(
  query: PackageQuery = {},
  signal?: AbortSignal
): Promise<PackageListResponse> {
  const url = new URL(`${API_URL}/packages`);

  if (query.search) url.searchParams.set("search", query.search);
  if (query.category && query.category !== "All") {
    url.searchParams.set("category", query.category);
  }
  if (query.minPrice !== undefined) {
    url.searchParams.set("minPrice", String(query.minPrice));
  }
  if (query.maxPrice !== undefined) {
    url.searchParams.set("maxPrice", String(query.maxPrice));
  }
  if (query.sort) url.searchParams.set("sort", query.sort);
  if (query.featured) url.searchParams.set("featured", "true");
  if (query.page !== undefined) url.searchParams.set("page", String(query.page));
  if (query.limit !== undefined) url.searchParams.set("limit", String(query.limit));

  const response = await fetch(url.toString(), {
    cache: "no-store",
    signal,
    headers: { Accept: "application/json" },
  });

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: Package[]; meta?: PackageListMeta }
    | null;

  if (!response.ok || !payload?.success || !Array.isArray(payload.data)) {
    throw new Error(apiErrorMessage(payload, response.status));
  }

  return {
    data: payload.data,
    meta:
      payload.meta ?? {
        total: payload.data.length,
        page: query.page ?? 1,
        limit: query.limit ?? 6,
        totalPages: 1,
      },
  };
}

export async function fetchPackageById(
  id: string,
  signal?: AbortSignal
): Promise<PackageDetails | null> {
  const response = await fetch(
    `${API_URL}/packages/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
      signal,
      headers: { Accept: "application/json" },
    }
  );

  if (response.status === 400 || response.status === 404) {
    return null;
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: PackageDetails }
    | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(apiErrorMessage(payload, response.status));
  }

  return payload.data;
}

export async function createPackage(
  input: CreatePackagePayload
): Promise<Package> {
  const response = await fetch(`${API_URL}/packages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: Package; message?: string }
    | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(apiErrorMessage(payload, response.status));
  }

  return payload.data;
}

export function fetchMyPackages(signal?: AbortSignal): Promise<Package[]> {
  return api.get<Package[]>("/packages/manage/mine", undefined, signal);
}

export function createManagedPackage(input: CreatePackagePayload): Promise<Package> {
  return api.post<Package>("/packages/manage", input);
}

export function updatePackage(
  id: string,
  input: UpdatePackagePayload
): Promise<Package> {
  return api.patch<Package>(`/packages/${encodeURIComponent(id)}`, input);
}

export function deletePackage(id: string): Promise<{ _id: string }> {
  return api.delete<{ _id: string }>(`/packages/${encodeURIComponent(id)}`);
}
