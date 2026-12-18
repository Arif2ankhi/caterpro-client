import type { Metadata } from "next";
import { AdminTransactionsView } from "@/components/dashboard/admin/AdminTransactionsView";

export const metadata: Metadata = {
  title: "Transactions | CaterPro Admin",
  description: "Review platform-wide Stripe transaction records and revenue.",
};

export default function AdminTransactionsPage() {
  return <AdminTransactionsView />;
}
