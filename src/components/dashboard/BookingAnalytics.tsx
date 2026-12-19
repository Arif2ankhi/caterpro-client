import {
  BarChart3,
  CheckCircle2,
  PieChart,
  TrendingUp,
  Trophy,
  UserCheck,
} from "lucide-react";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadges";
import {
  EmptyState,
  SectionCard,
  TableWrap,
  Td,
  Th,
} from "@/components/dashboard/ui";
import type { BookingAnalytics } from "@/lib/dashboard";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function monthLabel(year: number, month: number): string {
  return `${MONTHS[month - 1] ?? month} ${year}`;
}

export function BookingAnalyticsPanels({
  analytics,
  showManagers = false,
}: {
  analytics: BookingAnalytics;
  showManagers?: boolean;
}) {
  const {
    monthlyRevenue,
    statusDistribution,
    bookingsPerManager,
    popularPackages,
    completedAwaitingPayment,
  } = analytics;
  const totalStatusCount = statusDistribution.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard
          title="Monthly Revenue"
          description="Paid bookings grouped by month."
        >
          {monthlyRevenue.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No paid revenue yet"
              description="Monthly totals appear once completed bookings are paid through Stripe."
            />
          ) : (
            <ul className="space-y-2.5">
              {monthlyRevenue.map((point) => (
                <li
                  key={`${point.year}-${point.month}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {monthLabel(point.year, point.month)}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {formatNumber(point.bookings)} paid booking
                      {point.bookings === 1 ? "" : "s"}
                    </p>
                  </div>
                  <p className="font-display text-base font-semibold text-saffron-accent">
                    {formatBDT(point.revenue)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Booking Status Distribution"
          description="All bookings grouped by current status."
        >
          {statusDistribution.length === 0 ? (
            <EmptyState
              icon={PieChart}
              title="No bookings yet"
              description="Status counts appear as soon as booking requests arrive."
            />
          ) : (
            <ul className="space-y-3">
              {statusDistribution.map((item) => {
                const percent =
                  totalStatusCount > 0
                    ? Math.round((item.count / totalStatusCount) * 100)
                    : 0;
                return (
                  <li key={item.status} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <BookingStatusBadge status={item.status} />
                      <span className="text-xs font-semibold text-ink-soft">
                        {formatNumber(item.count)} · {percent}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-cream-deep">
                      <div
                        className="h-full rounded-full bg-saffron"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Most Popular Packages"
          description="Top 5 packages by booking count."
        >
          {popularPackages.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No package bookings yet"
              description="Popular packages are ranked by booking count."
            />
          ) : (
            <ul className="space-y-2.5">
              {popularPackages.map((pkg, index) => (
                <li
                  key={pkg.packageId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-saffron-soft text-xs font-bold text-saffron-accent">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {pkg.packageName}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {pkg.category ? `${pkg.category} · ` : ""}
                        {formatNumber(pkg.bookings)} booking
                        {pkg.bookings === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <p className="whitespace-nowrap text-xs font-semibold text-saffron-accent">
                    {formatBDT(pkg.revenue)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      {showManagers ? (
        <SectionCard
          title="Bookings per Catering Manager"
          description="Platform bookings grouped by manager, with verified paid revenue."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
              <UserCheck className="size-3.5 text-saffron-accent" aria-hidden="true" />
              {formatNumber(bookingsPerManager.length)} manager
              {bookingsPerManager.length === 1 ? "" : "s"}
            </span>
          }
        >
          {bookingsPerManager.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No manager bookings yet"
              description="Manager booking counts appear once customers start requesting packages."
            />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Manager</Th>
                  <Th>Bookings</Th>
                  <Th>Completed</Th>
                  <Th>Paid Revenue</Th>
                </tr>
              </thead>
              <tbody>
                {bookingsPerManager.map((manager) => (
                  <tr key={manager.managerId || "unassigned"}>
                    <Td>
                      <p className="font-semibold text-ink">
                        {manager.managerName || "Unassigned manager"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {manager.managerEmail || manager.managerId || "—"}
                      </p>
                    </Td>
                    <Td className="text-ink-soft">
                      {formatNumber(manager.bookingCount)}
                    </Td>
                    <Td className="text-ink-soft">
                      {formatNumber(manager.completedCount)}
                    </Td>
                    <Td className="whitespace-nowrap font-semibold text-ink">
                      {formatBDT(manager.paidRevenue)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </SectionCard>
      ) : null}

      <SectionCard
        title="Completed Bookings Awaiting Payment"
        description="Finished events where the customer has not completed Stripe payment yet."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron/25 bg-saffron-tint px-3 py-1 text-xs font-semibold text-saffron-accent">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {formatNumber(completedAwaitingPayment.count)} ·{" "}
            {formatBDT(completedAwaitingPayment.totalAmount)}
          </span>
        }
      >
        {completedAwaitingPayment.bookings.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Nothing awaiting payment"
            description="Every completed event is either paid or still progressing toward completion."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Package</Th>
                <Th>Event Date</Th>
                <Th>Guests</Th>
                <Th>Total</Th>
                <Th>Payment</Th>
              </tr>
            </thead>
            <tbody>
              {completedAwaitingPayment.bookings.map((booking) => (
                <tr key={booking._id}>
                  <Td>
                    <p className="font-semibold text-ink">
                      {booking.customerName || "Customer"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {booking.customerEmail || booking.eventType}
                    </p>
                  </Td>
                  <Td className="text-ink-soft">
                    {booking.packageName || "Package"}
                  </Td>
                  <Td className="whitespace-nowrap text-ink-soft">
                    {formatDate(booking.eventDate)}
                  </Td>
                  <Td className="text-ink-soft">
                    {formatNumber(booking.guestCount)}
                  </Td>
                  <Td className="whitespace-nowrap font-semibold text-ink">
                    {formatBDT(booking.totalAmount)}
                  </Td>
                  <Td>
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>
    </div>
  );
}
