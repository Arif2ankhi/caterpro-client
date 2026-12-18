import type { Metadata } from "next";
import { CustomerBookingDetailsView } from "@/components/dashboard/customer/CustomerBookingDetailsView";

export const metadata: Metadata = {
  title: "Booking Details | CaterPro",
  description: "View your booking, event timeline, package menu and payment status.",
};

interface BookingDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerBookingDetailsPage({
  params,
}: BookingDetailsPageProps) {
  const { id } = await params;
  return <CustomerBookingDetailsView bookingId={id} />;
}
