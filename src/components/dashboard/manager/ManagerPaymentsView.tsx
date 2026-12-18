"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ReceiptText,
  ShieldCheck,
  Wallet,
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
import { fetchManagerBookings, type Booking } from "@/lib/bookings";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import {
  TRANSACTION_STATUSES,
  fetchManagerTransactions,
  type Transaction,
} from "@/lib/payments";

export function ManagerPaymentsView() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetchManagerTransactions(controller.signal),
      fetchManagerBookings(undefined, controller.signal),
    ])
      .then(([transactionData, bookingData]) => {
        setTransactions(transactionData);
        setBookings(bookingData);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load payments and revenue right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const summary = useMemo(() => {
    const paid = transactions.filter((t) => t.status === "Paid");
    const pending = transactions.filter((t) => t.status === "Pending");
    const failed = transactions.filter((t) => t.status === "Failed");
    const totalReceived = paid.reduce((sum, t) => sum + t.amount, 0);
    const pendingAmount = pending.reduce((sum, t) => sum + t.amount, 0);
    const awaiting = bookings.filter(
      (b) => b.status === "Completed" && b.paymentStatus === "Unpaid"
    );
    const awaitingAmount = awaiting.reduce((sum, b) => sum + b.totalAmount, 0);
    return {
      paidCount: paid.length,
      pendingCount: pending.length,
      failedCount: failed.length,
      totalReceived,
      pendingAmount,
      awaiting,
      awaitingAmount,
    };
  }, [transactions, bookings]);

  const filteredTransactions = useMemo(
    () =>
      statusFilter === "All"
        ? transactions
        : transactions.filter((item) => item.status === statusFilter),
    [transactions, statusFilter]
  );

  return (
    <>
      <PageHeader
        eyebrow="Payments & Revenue"
        title={
          <>
            Revenue you&apos;ve earned,{" "}
            <span className="italic text-saffron">verified by Stripe.</span>
          </>
        }
        subtitle="Track successful customer payments, pending checkouts and completed events awaiting payment. Payment status changes only through Stripe verification."
        action={
          <Link
            href="/dashboard/manager/events"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
          >
            <CheckCircle2 className="size-4 text-saffron-accent" aria-hidden="true" />
            Confirmed Events
          </Link>
        }
      />

      {error && !isLoading ? (
        <div className="mb-6">
          <ErrorPanel message={error} onRetry={() => setRetryKey((key) => key + 1)} />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel label="Loading payments and revenue…" />
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Revenue Received"
              value={formatBDT(summary.totalReceived)}
              hint={`${summary.paidCount} successful transaction${summary.paidCount === 1 ? "" : "s"}`}
              icon={Wallet}
              tone="emerald"
            />
            <StatCard
              label="Pending Payments"
              value={formatBDT(summary.pendingAmount)}
              hint={`${summary.pendingCount} checkout${summary.pendingCount === 1 ? "" : "s"} awaiting Stripe`}
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Completed Awaiting Payment"
              value={formatBDT(summary.awaitingAmount)}
              hint={`${summary.awaiting.length} completed event${summary.awaiting.length === 1 ? "" : "s"} not yet paid`}
              icon={CreditCard}
              tone="rose"
            />
            <StatCard
              label="Total Transactions"
              value={transactions.length}
              hint={`${summary.failedCount} failed record${summary.failedCount === 1 ? "" : "s"}`}
              icon={ReceiptText}
              tone="violet"
            />
          </div>

          <SectionCard
            title="Completed Events Awaiting Payment"
            description="Finished events where the customer has not completed checkout yet. Only the customer can pay — from their dashboard via Stripe."
          >
            {summary.awaiting.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="All completed events are settled"
                description="When you move an event to Completed, it will appear here until the customer pays in full through Stripe."
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Customer</Th>
                    <Th>Package</Th>
                    <Th>Event Date</Th>
                    <Th>Guests</Th>
                    <Th>Total Due</Th>
                    <Th>Payment</Th>
                  </tr>
                </thead>
                <tbody>
                  {summary.awaiting.map((booking) => (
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
                        {booking.packageSnapshot.name}
                      </Td>
                      <Td className="whitespace-nowrap text-ink-soft">
                        {formatDate(booking.eventDate)}
                      </Td>
                      <Td className="text-ink-soft">{booking.guestCount}</Td>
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
            title="Transactions"
            description="Every Stripe checkout session tied to your packages."
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                <ReceiptText className="size-3.5 text-saffron-accent" aria-hidden="true" />
                {filteredTransactions.length} of {transactions.length}
              </span>
            }
          >
            <div className="mb-5 flex flex-wrap gap-2">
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

            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={CreditCard}
                title={
                  transactions.length === 0
                    ? "No transactions yet"
                    : "No transactions with this status"
                }
                description={
                  transactions.length === 0
                    ? "Transactions appear automatically once a customer pays for a Completed event through Stripe checkout."
                    : "Try a different status filter to see other payment records."
                }
                action={
                  transactions.length === 0 ? (
                    <Link
                      href="/dashboard/manager/events"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                    >
                      Go to Confirmed Events
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStatusFilter("All")}
                      className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink transition hover:border-saffron/40"
                    >
                      Show all transactions
                    </button>
                  )
                }
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Transaction ID</Th>
                    <Th>Customer</Th>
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
            <p>
              Managers cannot mark payments as paid or edit amounts. Revenue is counted only
              from Stripe-verified transactions, and customers pay the full server-calculated
              total after an event is Completed — no deposits or partial payments.
            </p>
          </div>

          {summary.pendingCount > 0 ? (
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              <Loader2 className="size-3.5 text-saffron-accent" aria-hidden="true" />
              Pending checkouts are confirmed automatically when Stripe completes verification.
            </p>
          ) : null}
        </div>
      )}
    </>
  );
}
