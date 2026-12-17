import { API_URL } from "@/lib/api-client";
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
