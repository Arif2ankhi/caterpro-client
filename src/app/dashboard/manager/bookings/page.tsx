import type { Metadata } from "next";
import { ManagerBookingsView } from "@/components/dashboard/manager/ManagerBookingsView";

export const metadata: Metadata = {
  title: "Booking Requests | CaterPro Manager",
  description: "Accept or reject incoming booking requests for your catering packages.",
};

export default function ManagerBookingsPage() {
  return <ManagerBookingsView />;
}
