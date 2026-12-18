import type { BookingStatus, PaymentStatus } from "@/lib/bookings";

const badgeBase =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em]";

const bookingStyles: Record<BookingStatus, string> = {
  Pending:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300",
  Confirmed:
    "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-300",
  Preparation:
    "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-300",
  "In Progress":
    "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-400/30 dark:bg-orange-500/10 dark:text-orange-300",
  Completed:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  Rejected:
    "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300",
  Cancelled:
    "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-500/30 dark:bg-stone-500/10 dark:text-stone-300",
};

const paymentStyles: Record<PaymentStatus, string> = {
  Unpaid:
    "border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-500/30 dark:bg-stone-500/10 dark:text-stone-300",
  Pending:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300",
  Paid:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  Failed:
    "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300",
  Refunded:
    "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-300",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`${badgeBase} ${bookingStyles[status] ?? bookingStyles.Pending}`}>
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`${badgeBase} ${paymentStyles[status] ?? paymentStyles.Unpaid}`}>
      {status}
    </span>
  );
}

const roleStyles: Record<string, string> = {
  CUSTOMER:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300",
  MANAGER:
    "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-400/30 dark:bg-teal-500/10 dark:text-teal-300",
  ADMIN:
    "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-400/30 dark:bg-violet-500/10 dark:text-violet-300",
};

export function RoleBadge({ role }: { role: string }) {
  const normalized = role.toUpperCase();
  return (
    <span className={`${badgeBase} ${roleStyles[normalized] ?? roleStyles.CUSTOMER}`}>
      {normalized}
    </span>
  );
}

export function UserStatusBadge({ status }: { status: string }) {
  const active = status.toLowerCase() === "active";
  return (
    <span
      className={`${badgeBase} ${
        active
          ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300"
      }`}
    >
      {status}
    </span>
  );
}

export function TransactionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Succeeded: paymentStyles.Paid,
    Paid: paymentStyles.Paid,
    Pending: paymentStyles.Pending,
    Failed: paymentStyles.Failed,
    Refunded: paymentStyles.Refunded,
  };
  return (
    <span className={`${badgeBase} ${styles[status] ?? paymentStyles.Unpaid}`}>
      {status}
    </span>
  );
}
