import Link from "next/link";
import { ArrowRight, Check, ChefHat, ShieldCheck, Sparkles, UtensilsCrossed } from "lucide-react";

const heroImage =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,158,11,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(217,119,6,0.1),_transparent_50%)]"
        aria-hidden="true"
      />
      <div
        className="pattern-dots pointer-events-none absolute right-[6%] top-16 hidden h-40 w-40 opacity-60 lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          <span className="animate-rise inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-surface/80 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-saffron-accent shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Catering, crafted around your moment
          </span>

          <h1 className="animate-rise mt-6 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-tight text-ink [animation-delay:100ms] sm:text-6xl xl:text-[4.6rem]">
            Gather everyone around a table they&apos;ll{" "}
            <span className="relative inline-block italic text-saffron">
              remember.
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-saffron/40"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8c40-6 80-6 120-2s55 4 76-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="animate-rise mt-6 max-w-xl text-base leading-relaxed text-ink-soft [animation-delay:200ms] sm:text-lg">
            CaterPro brings trusted local caterers, curated menus and transparent per-person
            pricing into one calm place. Book your date, follow every detail, and pay in full
            only after your event is complete.
          </p>

          <div className="animate-rise mt-8 flex flex-col gap-3 [animation-delay:300ms] sm:flex-row sm:items-center">
            <Link
              href="/packages"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_36px_-16px_rgba(217,119,6,0.85)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              Explore Catering Services
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-saffron/50 hover:text-saffron-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              <ChefHat className="size-4 text-saffron" aria-hidden="true" />
              Become a Catering Partner
            </Link>
          </div>

          <ul className="animate-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-soft [animation-delay:400ms]">
            <li className="flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              Pay after your event is completed
            </li>
            <li className="flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              Curated menus from verified partners
            </li>
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div
            className="absolute -right-6 -top-8 size-40 rounded-full bg-saffron/20 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-10 -left-8 hidden size-48 rounded-full border-[20px] border-saffron-soft/70 sm:block"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="relative aspect-[4/4.6] overflow-hidden rounded-[2.75rem] bg-night shadow-warm-lg ring-1 ring-ink/5">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.2s] ease-out hover:scale-[1.03]"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(28,25,23,0.02) 0%, rgba(28,25,23,0.1) 50%, rgba(28,25,23,0.72) 100%), url(${heroImage})`,
                }}
                role="img"
                aria-label="A warmly lit table spread of freshly prepared catering dishes"
              />

              <div className="animate-floaty absolute left-5 top-5 flex items-center gap-2.5 rounded-2xl border border-line bg-surface/90 px-3.5 py-2.5 shadow-warm backdrop-blur-md sm:left-6 sm:top-6">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-saffron-soft text-saffron-accent">
                  <UtensilsCrossed className="size-4" aria-hidden="true" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-saffron-accent">
                    Freshly curated
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    Menus for every gathering
                  </span>
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 rounded-3xl border border-white/15 bg-night/85 p-4 text-white backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-saffron text-white">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold leading-snug">
                      Pay after your event is completed.
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-stone-300">
                      No advance payments, no surprises — settle the full bill once
                      everything is served.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
