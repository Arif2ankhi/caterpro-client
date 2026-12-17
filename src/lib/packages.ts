import { API_URL } from "@/lib/api-client";

export interface PackageView {
  id: string;
  name: string;
  description: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
}

interface ApiPackage {
  _id: string;
  name: string;
  description: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
}

export async function getPackages(categoryId?: string): Promise<PackageView[]> {
  try {
    const url = new URL(`${API_URL}/packages`);
    url.searchParams.set("limit", "100");
    if (categoryId) url.searchParams.set("categoryId", categoryId);

    const response = await fetch(url.toString(), {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Packages request failed: ${response.status}`);

    const payload = (await response.json()) as {
      success?: boolean;
      data?: ApiPackage[];
    };
    if (!payload.success || !Array.isArray(payload.data)) {
      throw new Error("Unexpected packages response");
    }

    return payload.data.map((pkg) => ({
      id: pkg._id,
      name: pkg.name,
      description: pkg.description,
      image: pkg.image,
      categoryId: pkg.categoryId,
      pricePerPerson: pkg.pricePerPerson,
      minGuests: pkg.minGuests,
    }));
  } catch {
    return [];
  }
}
