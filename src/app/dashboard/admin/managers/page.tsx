import type { Metadata } from "next";
import { AdminManagersView } from "@/components/dashboard/admin/AdminManagersView";

export const metadata: Metadata = {
  title: "Manage Managers | CaterPro Admin",
  description: "Authorize and activate catering managers on CaterPro.",
};

export default function AdminManagersPage() {
  return <AdminManagersView />;
}
