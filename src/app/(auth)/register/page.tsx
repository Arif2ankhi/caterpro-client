import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";
import type { AuthStoryPanelProps } from "@/components/auth/AuthStoryPanel";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a CaterPro customer account to explore curated catering packages and book with confidence.",
};

const story: AuthStoryPanelProps = {
  badge: "Join CaterPro",
  title: (
    <>
      A seat at the table,{" "}
      <span className="italic text-saffron-light">saved for you.</span>
    </>
  ),
  description:
    "Create an account to explore curated menus, follow every detail of your event, and settle your bill only once the last plate is served.",
  perks: [
    "Curated menus from admin-verified caterers",
    "Track your booking from request to final course",
    "Pay in full only after your event is completed",
  ],
  footnoteTitle: "Simple, honest booking.",
  footnoteDescription:
    "Fixed per-person pricing, no negotiations, and payment unlocked only after your event is completed.",
};

export default function RegisterPage() {
  return (
    <AuthCard story={story}>
      <RegisterForm />
    </AuthCard>
  );
}
