import { CalendarCheck2, Compass, ListChecks, PartyPopper } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const steps = [
  {
    number: "01",
    title: "Explore",
    description:
      "Browse curated catering packages and peek inside each menu, per-person price and minimum guest count.",
    Icon: Compass,
  },
  {
    number: "02",
    title: "Share your requirements",
    description:
      "Tell us your event type, date, venue, guest count and any special instructions for the day.",
    Icon: ListChecks,
  },
  {
    number: "03",
    title: "Confirm your booking",
    description:
      "Your caterer reviews the request and confirms the details so you can plan the rest with ease.",
    Icon: CalendarCheck2,
  },
  {
    number: "04",
    title: "Enjoy & pay afterwards",
    description:
      "Savour the event while every step is tracked. Settle the full amount only after it is completed.",
    Icon: PartyPopper,
  },
];

export function HowItWorks() {
  return (
    <section className="relative border-y border-line/80 bg-cream-warm/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="How CaterPro works"
          title={
            <>
              From first idea to <span className="italic text-saffron">final bite</span>
            </>
          }
          description="Four simple steps between you and a gathering everyone will talk about."
        />

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.number}
              className="group relative flex flex-col rounded-[1.75rem] border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-saffron/35 hover:shadow-warm"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent transition-colors duration-300 group-hover:bg-saffron group-hover:text-white">
                  <step.Icon className="size-5" aria-hidden="true" />
                </span>
                <span
                  className="select-none font-display text-3xl font-semibold text-line-strong transition-colors duration-300 group-hover:text-saffron/50"
                  aria-hidden="true"
                >
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
