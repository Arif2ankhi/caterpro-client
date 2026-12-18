import { API_URL, api } from "@/lib/api-client";
import { popularCategories } from "@/lib/mock-data";

export interface CategoryView {
  id: string;
  name: string;
  description: string;
  image: string;
}

interface ApiCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
}

export function slugifyCategory(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fallbackCategories(): CategoryView[] {
  return popularCategories.map((category) => ({
    id: category.slug,
    name: category.name,
    description: category.tagline,
    image: category.image,
  }));
}

export async function getCategories(): Promise<CategoryView[]> {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Categories request failed: ${response.status}`);

    const payload = (await response.json()) as {
      success?: boolean;
      data?: ApiCategory[];
    };
    if (!payload.success || !Array.isArray(payload.data)) {
      throw new Error("Unexpected categories response");
    }

    return payload.data.map((category) => ({
      id: category._id,
      name: category.name,
      description: category.description,
      image: category.image,
    }));
  } catch {
    // Keep the page usable if the API is unreachable during preview/build.
    return fallbackCategories();
  }
}

export interface CategoryRecord {
  _id: string;
  name: string;
  description: string;
  image: string;
  createdAt: string;
}

export interface CategoryPayload {
  name: string;
  description: string;
  image: string;
}

export function fetchAllCategories(signal?: AbortSignal): Promise<CategoryRecord[]> {
  return api.get<CategoryRecord[]>("/categories", undefined, signal);
}

export function createCategory(payload: CategoryPayload): Promise<CategoryRecord> {
  return api.post<CategoryRecord>("/categories", payload);
}

export function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>
): Promise<CategoryRecord> {
  return api.patch<CategoryRecord>(`/categories/${encodeURIComponent(id)}`, payload);
}

export function deleteCategory(id: string): Promise<{ _id: string }> {
  return api.delete<{ _id: string }>(`/categories/${encodeURIComponent(id)}`);
}
