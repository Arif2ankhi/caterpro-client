"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  ReceiptText,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  PaymentStatusBadge,
  TransactionStatusBadge,
} from "@/components/dashboard/StatusBadges";
import {
  EmptyState,
  ErrorPanel,
  LoadingPanel,
  PageHeader,
  SectionCard,
  StatCard,
  TableWrap,
  Td,
  Th,
} from "@/components/dashboard/ui";
import { formatBDT, formatDate, formatDateTime, formatNumber } from "@/lib/format";
import {
  TRANSACTION_STATUSES,
  fetchAdminPayments,
  type AdminPaymentsResponse,
} from "@/lib/payments";

export function AdminTransactionsView() {
  const [payments, setPayments] = useState<AdminPaymentsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchAdminPayments({}, controller.signal)
      .then((data) => setPayments(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load transactions right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const transactions = useMemo(() => payments?.transactions ?? [], [payments]);
  const awaiting = useMemo(
    () => payments?.completedUnpaidBookings ?? [],
    [payments]
  );

  const stats = useMemo(() => {
    const failed = transactions.filter(
      (t) => t.status === "Failed" || t.status === "Refunded"
    );
    return {
      totalReceived: payments?.totalRevenueReceived ?? 0,
      successfulCount: payments?.successfulTransactions ?? 0,
      pendingCount: payments?.pendingPayments ?? 0,
      pendingAmount: payments?.pendingPaymentsAmount ?? 0,
      failedCount: failed.length,
    };
  }, [payments, transactions]);

  const filteredTransactions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return transactions.filter((transaction) => {
      if (statusFilter !== "All" && transaction.status !== statusFilter) return false;
      if (!term) return true;
      return (
        transaction.transactionId.toLowerCase().includes(term) ||
        (transaction.customerName || "").toLowerCase().includes(term) ||
        (transaction.customerEmail || "").toLowerCase().includes(term) ||
        (transaction.managerName || "").toLowerCase().includes(term) ||
        (transaction.packageName || "").toLowerCase().includes(term)
      );
    });
  }, [transactions, statusFilter, search]);

  return (
    <>
      <PageHeader
        eyebrow="Transactions"
        title={
          <>
            Every payment, <span className="italic text-saffron">verified by Stripe.</span>
          </>
        }
        subtitle="Platform-wide transaction ledger across all customers and managers. Revenue is counted only from Stripe-verified successful sessions — no manual overrides, deposits or partial payments exist."
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading transactions…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Revenue Received"
              value={formatBDT(stats.totalReceived)}
              hint={`${stats.successfulCount} successful transaction${stats.successfulCount === 1 ? "" : "s"}`}
              icon={Wallet}
              tone="emerald"
            />
            <StatCard
              label="Pending Payments"
              value={formatBDT(stats.pendingAmount)}
              hint={`${stats.pendingCount} checkout${stats.pendingCount === 1 ? "" : "s"} awaiting Stripe`}
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Total Transactions"
              value={formatNumber(transactions.length)}
              hint="All checkout sessions recorded"
              icon={ReceiptText}
              tone="violet"
            />
            <StatCard
              label="Failed / Refunded"
              value={formatNumber(stats.failedCount)}
              hint="Sessions not counted as revenue"
              icon={XCircle}
              tone="rose"
            />
          </div>

          <SectionCard
            title="Completed Bookings Awaiting Payment"
            description="Events marked Completed where the customer has not yet paid in full through Stripe."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <CreditCard className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {awaiting.length} awaiting payment
              </span>
            }
          >
            {awaiting.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No completed bookings awaiting payment"
                description="Every completed event on the platform is either paid or still in progress."
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Customer</Th>
                    <Th>Package</Th>
                    <Th>Manager</Th>
                    <Th>Event Date</Th>
                    <Th>Total Due</Th>
                    <Th>Payment</Th>
                  </tr>
                </thead>
                <tbody>
                  {awaiting.map((booking) => (
                    <tr key={booking._id}>
                      <Td>
                        <p className="font-semibold text-ink">
                          {booking.customerName || "Customer"}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {booking.customerEmail || "No email on file"}
                        </p>
                      </Td>
                      <Td className="text-ink-soft">
                        {booking.packageSnapshot.name}
                      </Td>
                      <Td className="text-ink-soft">
                        {booking.managerName || "—"}
                      </Td>
                      <Td className="whitespace-nowrap text-ink-soft">
                        {formatDate(booking.eventDate)}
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

          <SectionCard
            title="Transaction Ledger"
            description="Newest transactions first, with customer, manager and package details."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <CreditCard className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {filteredTransactions.length} of {transactions.length}
              </span>
            }
          >
            <div className="mb-5 space-y-3">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search transactions"
                  placeholder="Search transaction ID, customer, manager…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["All", ...TRANSACTION_STATUSES] as const).map((filter) => {
                  const active = statusFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      aria-pressed={active}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                          : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title={
                  transactions.length === 0
                    ? "No transactions yet"
                    : "No transactions match your filters"
                }
                description={
                  transactions.length === 0
                    ? "When customers pay for completed events through Stripe, verified transactions appear here."
                    : "Try another status or clear the search to see more transactions."
                }
                action={
                  transactions.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter("All");
                        setSearch("");
                      }}
                      className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink transition hover:border-saffron/40"
                    >
                      Clear filters
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Transaction ID</Th>
                    <Th>Customer</Th>
                    <Th>Manager</Th>
                    <Th>Package</Th>
                    <Th>Amount</Th>
                    <Th>Method</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <Td>
                        <p className="font-mono text-xs text-ink-soft">
                          {transaction.transactionId}
                        </p>
                      </Td>
                      <Td>
                        <p className="font-semibold text-ink">
                          {transaction.customerName || "Customer"}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {transaction.customerEmail || "No email on file"}
                        </p>
                      </Td>
                      <Td className="text-ink-soft">
                        {transaction.managerName || "—"}
                      </Td>
                      <Td className="text-ink-soft">
                        {transaction.packageName || "Catering booking"}
                      </Td>
                      <Td className="whitespace-nowrap font-semibold text-ink">
                        {formatBDT(transaction.amount)}
                      </Td>
                      <Td className="text-ink-soft">{transaction.paymentMethod}</Td>
                      <Td>
                        <TransactionStatusBadge status={transaction.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-ink-soft">
                        {formatDateTime(transaction.createdAt)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>

          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3.5 text-xs leading-relaxed text-ink-soft shadow-card">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
            <p className="flex items-start gap-1.5">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              Payment statuses are changed only by Stripe verification. Admins and managers
              can view transactions but cannot mark a booking as paid manually.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
