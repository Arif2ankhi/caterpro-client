import { UtensilsCrossed } from "lucide-react";

export default function Loading() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream px-5 text-center">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pattern-dots pointer-events-none absolute right-8 top-10 hidden h-28 w-28 opacity-40 sm:block"
        aria-hidden="true"
      />

      <div
        role="status"
        aria-live="polite"
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative grid size-24 place-items-center">
          <span
            className="absolute inset-0 animate-spin rounded-full border-[3px] border-saffron/15 border-t-saffron"
            style={{ animationDuration: "1.1s" }}
            aria-hidden="true"
          />
          <span
            className="absolute inset-2.5 rounded-full bg-cream blur-md"
            aria-hidden="true"
          />
          <span className="relative grid size-16 place-items-center rounded-full bg-saffron-soft text-saffron-accent shadow-[0_16px_36px_-18px_rgba(217,119,6,0.85)]">
            <UtensilsCrossed className="size-7" strokeWidth={2} aria-hidden="true" />
          </span>
        </div>

        <p className="mt-8 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Preparing your table...
        </p>
        <p className="mt-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink-muted">
          Loading CaterPro
        </p>
      </div>
    </div>
  );
}
