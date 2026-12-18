import type { Metadata } from "next";
import { PackageDetailsView } from "@/components/packages/PackageDetailsView";

export const metadata: Metadata = {
  title: "Package Details",
  description:
    "Explore the full menu, per-person pricing, payment rules and catering partner details for this CaterPro package.",
};

interface PackageDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function PackageDetailsPage({ params }: PackageDetailsPageProps) {
  const { id } = await params;
  return <PackageDetailsView packageId={id} />;
}
