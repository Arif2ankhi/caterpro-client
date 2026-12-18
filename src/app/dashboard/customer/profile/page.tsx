import type { Metadata } from "next";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "Profile Management | CaterPro",
  description: "Manage your CaterPro profile, contact details and account information.",
};

export default function CustomerProfilePage() {
  return <ProfileView mode="CUSTOMER" />;
}
