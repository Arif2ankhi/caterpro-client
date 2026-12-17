import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { featuredPackages } from "@/lib/mock-data";

const numberFormatter = new Intl.NumberFormat("en-US");

export function FeaturedPackages() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Featured packages"
            title={
              <>
                Menus made for <span className="italic text-saffron">moments</span>
              </>
            }
            description="A handpicked preview of our most-loved catering packages. Every menu can be tailored with your chosen caterer."
          />
          <Link
            href="/packages"
            className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-saffron/50 hover:text-saffron-accent sm:self-auto"
          >
            Browse all packages
            <ArrowUpRight
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:border-saffron/30 hover:shadow-warm-lg"
            >
              <div className="relative h-52 overflow-hidden bg-cream-warm">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(28,25,23,0) 35%, rgba(28,25,23,0.45) 100%), url(${pkg.image})`,
                  }}
                  role="img"
                  aria-label={`${pkg.name} catering spread`}
                />
                <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
                  {pkg.category}
                </span>
                {pkg.badge ? (
                  <span className="absolute right-4 top-4 rounded-full bg-saffron px-3 py-1 text-xs font-semibold text-white shadow-sm">
                    {pkg.badge}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  {pkg.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {pkg.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line/80 pt-5">
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Per person
                    </p>
                    <p className="mt-0.5 font-display text-xl font-semibold text-ink">
                      <span className="text-sm font-semibold text-saffron-accent">BDT</span>{" "}
                      {numberFormatter.format(pkg.pricePerPerson)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs font-medium text-ink-soft">
                    <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                    Min. {pkg.minGuests} guests
                  </div>
                </div>

                <Link
                  href={`/packages/${pkg.id}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-cream px-4 py-3 text-sm font-semibold text-ink transition duration-200 group-hover:border-saffron group-hover:bg-saffron group-hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
                >
                  View Details
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
