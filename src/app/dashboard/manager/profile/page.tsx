import type { Metadata } from "next";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "Profile Management | CaterPro Manager",
  description: "Manage your personal and catering business profile.",
};

export default function ManagerProfilePage() {
  return <ProfileView mode="MANAGER" />;
}
