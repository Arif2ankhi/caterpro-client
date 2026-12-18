import type { Metadata } from "next";
import { CustomerOverviewView } from "@/components/dashboard/customer/CustomerOverviewView";

export const metadata: Metadata = {
  title: "Customer Overview | CaterPro",
  description: "Track your catering bookings, event progress and payments.",
};

export default function CustomerOverviewPage() {
  return <CustomerOverviewView />;
}
