import type { Metadata } from "next";
import { AdminBookingsView } from "@/components/dashboard/admin/AdminBookingsView";

export const metadata: Metadata = {
  title: "Manage Bookings | CaterPro Admin",
  description: "Audit every catering booking, event status and payment status.",
};

export default function AdminBookingsPage() {
  return <AdminBookingsView />;
}
