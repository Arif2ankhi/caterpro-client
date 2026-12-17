import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your CaterPro dashboard — manage your profile photo, explore catering categories and follow your bookings.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
