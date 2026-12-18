import type { Metadata } from "next";
import { AdminCustomersView } from "@/components/dashboard/admin/AdminCustomersView";

export const metadata: Metadata = {
  title: "Manage Customers | CaterPro Admin",
  description: "Review customer accounts, change roles and manage account status.",
};

export default function AdminCustomersPage() {
  return <AdminCustomersView />;
}
