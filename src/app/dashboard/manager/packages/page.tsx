import type { Metadata } from "next";
import { ManagerPackagesView } from "@/components/dashboard/manager/ManagerPackagesView";

export const metadata: Metadata = {
  title: "Manage Packages | CaterPro Manager",
  description: "Create, edit and soft-delete your catering packages and embedded menu items.",
};

export default function ManagerPackagesPage() {
  return <ManagerPackagesView />;
}
