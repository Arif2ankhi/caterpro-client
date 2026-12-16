import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import type { AuthStoryPanelProps } from "@/components/auth/AuthStoryPanel";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to CaterPro to follow your bookings, revisit curated menus and manage your events.",
};

const story: AuthStoryPanelProps = {
  badge: "Welcome back",
  title: (
    <>
      Your table is waiting,{" "}
      <span className="italic text-saffron-light">just as you left it.</span>
    </>
  ),
  description:
    "Sign in to follow every booking, revisit your favourite menus and settle your bill only after your event is completed.",
  perks: [
    "Pick up right where you left off",
    "Track events from Confirmed to Completed",
    "Full payment unlocked only after completion",
  ],
  footnoteTitle: "One home for every role.",
  footnoteDescription:
    "CUSTOMER, MANAGER and ADMIN accounts each get a workspace shaped around what they need to do.",
};

export default function LoginPage() {
  return (
    <AuthCard story={story}>
      <LoginForm />
    </AuthCard>
  );
}
