import type { Metadata } from "next";
import { AdminPackagesView } from "@/components/dashboard/admin/AdminPackagesView";

export const metadata: Metadata = {
  title: "Manage Packages | CaterPro Admin",
  description: "Audit packages across all managers, control availability and soft-delete.",
};

export default function AdminPackagesPage() {
  return <AdminPackagesView />;
}
