import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldX } from "lucide-react";

export const metadata: Metadata = {
  title: "Unauthorized | CaterPro",
  description: "You do not have permission to view this page.",
};

export default function UnauthorizedPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream px-5 py-16 text-center">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 top-16 size-72 rounded-full bg-saffron-soft/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pattern-dots pointer-events-none absolute right-10 top-14 hidden h-32 w-32 opacity-40 sm:block"
        aria-hidden="true"
      />
      <div
        className="pattern-dots pointer-events-none absolute bottom-10 left-10 hidden h-24 w-24 opacity-30 md:block"
        aria-hidden="true"
      />

      <section className="relative z-10 w-full max-w-2xl rounded-[2rem] border border-line bg-surface/90 px-6 py-10 shadow-warm-lg backdrop-blur-sm sm:px-10 sm:py-12">
        <div className="relative mx-auto grid size-28 place-items-center">
          <span
            className="absolute inset-0 rounded-full border border-dashed border-saffron/30"
            aria-hidden="true"
          />
          <span className="grid size-20 place-items-center rounded-full bg-saffron-soft text-saffron-accent shadow-[0_18px_40px_-18px_rgba(217,119,6,0.85)]">
            <ShieldX className="size-9" strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <p className="mt-7 font-display text-6xl font-semibold leading-none tracking-tight text-saffron sm:text-7xl">
          403
        </p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-saffron-tint px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-saffron-accent">
          <ShieldX className="size-3.5" aria-hidden="true" />
          Access denied
        </span>

        <h1 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
          You don&apos;t have permission to view this page.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
          Your account role does not have access to this area. Return to your dashboard
          or head back to the home page.
        </p>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            href="/dashboard"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-saffron px-6 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Go to Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/15 bg-cream px-6 text-sm font-semibold text-ink transition hover:border-ink/30 hover:bg-cream-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
