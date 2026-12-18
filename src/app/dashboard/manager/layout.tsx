import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function ManagerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="MANAGER">{children}</DashboardShell>;
}
