import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/ui";
import { PackagesView } from "@/components/packages/PackagesView";

export const metadata: Metadata = {
  title: "Explore Packages | CaterPro",
  description: "Browse live catering packages and embedded menus.",
};

export default function CustomerPackagesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Explore All Packages"
        title={
          <>
            Find the perfect menu for <span className="italic text-saffron">your table.</span>
          </>
        }
        subtitle="Search, filter and compare live catering packages. Open any package to view its full menu and send a booking request — payment stays locked until your event is completed."
      />
      <PackagesView embedded allowCreate={false} />
    </>
  );
}
