import type { Metadata } from "next";
import { ManagerEventsView } from "@/components/dashboard/manager/ManagerEventsView";

export const metadata: Metadata = {
  title: "Confirmed Events | CaterPro Manager",
  description: "Advance confirmed events through preparation, in progress and completion.",
};

export default function ManagerEventsPage() {
  return <ManagerEventsView />;
}
