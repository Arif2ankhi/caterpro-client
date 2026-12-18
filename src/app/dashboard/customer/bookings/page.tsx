import type { Metadata } from "next";
import { CustomerBookingsView } from "@/components/dashboard/customer/CustomerBookingsView";

export const metadata: Metadata = {
  title: "My Bookings | CaterPro",
  description: "View and manage your catering bookings and payment history.",
};

export default function CustomerBookingsPage() {
  return <CustomerBookingsView />;
}
