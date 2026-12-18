import type { Metadata } from "next";
import { ManagerPaymentsView } from "@/components/dashboard/manager/ManagerPaymentsView";

export const metadata: Metadata = {
  title: "Payments & Revenue | CaterPro Manager",
  description: "Track transactions, revenue received and pending payments.",
};

export default function ManagerPaymentsPage() {
  return <ManagerPaymentsView />;
}
