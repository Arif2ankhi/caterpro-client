import type { Metadata } from "next";
import { AdminCategoriesView } from "@/components/dashboard/admin/AdminCategoriesView";

export const metadata: Metadata = {
  title: "Manage Categories | CaterPro Admin",
  description: "Create, edit and delete CaterPro catering categories.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
