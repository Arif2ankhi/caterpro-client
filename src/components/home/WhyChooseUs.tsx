import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  ChefHat,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const features = [
  {
    Icon: ShieldCheck,
    title: "Pay only after completion",
    description:
      "Your payment unlocks once the event is marked Completed. No deposits, no partial payments — ever.",
  },
  {
    Icon: UtensilsCrossed,
    title: "Menus inside every package",
    description:
      "Each package carries its own curated menu, so you know exactly what will be served before you book.",
  },
  {
    Icon: BadgeCheck,
    title: "Admin-verified partners",
    description:
      "Every catering manager is reviewed and authorised by our team before their menus go live.",
  },
  {
    Icon: ReceiptText,
    title: "Honest per-person pricing",
    description:
      "Your total is always price per person × guest count, calculated securely on our side. No hidden extras.",
  },
  {
    Icon: Activity,
    title: "Follow every step live",
    description:
      "From Confirmed to Preparation, In Progress and Completed — watch your event progress from your dashboard.",
  },
  {
    Icon: Sparkles,
    title: "A helpful AI sous-chef",
    description:
      "Tell CaterPro Assistant your event type, guest count and budget, and get thoughtful package suggestions.",
  },
];

export function WhyChooseUs() {
  return (
    <section id="about" className="relative scroll-mt-28 pb-4 pt-4 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Why choose CaterPro"
          title={
            <>
              Calm planning, <span className="italic text-saffron">generous tables</span>
            </>
          }
          description="We handle the awkward bits — pricing games, endless phone calls and payment worries — so you can focus on your guests."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-[1.75rem] border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-saffron/35 hover:shadow-warm"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent transition-colors duration-300 group-hover:bg-saffron group-hover:text-white">
                <feature.Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {feature.description}
              </p>
            </article>
          ))}
        </div>

        {/* Partner CTA */}
        <div className="relative mt-20 overflow-hidden rounded-[2.5rem] bg-night px-6 py-12 text-white shadow-warm-lg sm:px-12 sm:py-16 lg:px-16">
          <div className="pattern-dots-light absolute inset-0 opacity-60" aria-hidden="true" />
          <div
            className="absolute -right-20 -top-24 size-80 rounded-full bg-saffron/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-28 -left-16 size-72 rounded-full bg-saffron-light/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-saffron-light backdrop-blur">
                <ChefHat className="size-3.5" aria-hidden="true" />
                For catering partners
              </span>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                Your menus deserve a{" "}
                <span className="italic text-saffron-light">bigger table.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-300">
                Bring your catering business to CaterPro — publish packages with embedded
                menus, accept booking requests and manage every event from one calm
                dashboard. Manager accounts are approved by our admin team.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0 lg:flex-col">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_36px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-light hover:text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-light"
              >
                Become a Catering Partner
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/#contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-saffron/60 hover:bg-white/10"
              >
                Talk to our team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
