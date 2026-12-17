import type { Metadata } from "next";
import { PackagesView } from "@/components/packages/PackagesView";

export const metadata: Metadata = {
  title: "Catering Packages",
  description:
    "Explore every CaterPro catering package — weddings, corporate lunches, birthdays, outdoor gatherings and family feasts — with transparent per-person pricing.",
};

export default function PackagesPage() {
  return <PackagesView />;
}
