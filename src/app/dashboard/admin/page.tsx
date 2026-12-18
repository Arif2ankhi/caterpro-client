import type { Metadata } from "next";
import { AdminOverviewView } from "@/components/dashboard/admin/AdminOverviewView";

export const metadata: Metadata = {
  title: "Admin Overview | CaterPro",
  description: "Platform-wide user, package, booking and payment overview.",
};

export default function AdminOverviewPage() {
  return <AdminOverviewView />;
}
