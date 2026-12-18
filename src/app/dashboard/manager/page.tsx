import type { Metadata } from "next";
import { ManagerOverviewView } from "@/components/dashboard/manager/ManagerOverviewView";

export const metadata: Metadata = {
  title: "Manager Overview | CaterPro",
  description: "Track packages, booking requests, confirmed events and revenue.",
};

export default function ManagerOverviewPage() {
  return <ManagerOverviewView />;
}
