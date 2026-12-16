import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Cake,
  Heart,
  TreePine,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { popularCategories } from "@/lib/mock-data";

const categoryIcons: Record<string, LucideIcon> = {
  wedding: Heart,
  corporate: Briefcase,
  birthday: Cake,
  outdoor: TreePine,
  "family-gathering": UsersRound,
};

export function PopularCategories() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Popular categories"
          title={
            <>
              Find your kind of <span className="italic text-saffron">gathering</span>
            </>
          }
          description="From grand weddings to easy family weekends — start with the occasion and we'll help with the menu."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {popularCategories.map((category) => {
            const Icon = categoryIcons[category.slug] ?? Heart;
            return (
              <Link
                key={category.slug}
                href={`/packages?category=${category.slug}`}
                className="group relative flex min-h-[17rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-ink p-5 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-warm-lg"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(28,25,23,0.08) 0%, rgba(28,25,23,0.38) 45%, rgba(28,25,23,0.92) 100%), url(${category.image})`,
                  }}
                  aria-hidden="true"
                />

                <div className="relative flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-2xl border border-white/15 bg-white/15 text-saffron-light backdrop-blur-sm">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 opacity-0 backdrop-blur-sm transition duration-300 group-hover:bg-saffron group-hover:text-white group-hover:opacity-100">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="relative">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-stone-300">
                    {category.packageCount} packages
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-sm text-stone-300">{category.tagline}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
