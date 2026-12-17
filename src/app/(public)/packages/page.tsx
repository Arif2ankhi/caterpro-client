import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  ChefHat,
  Sparkles,
  Users,
} from "lucide-react";
import { CategoryCard } from "@/components/shared/CategoryCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getCategories } from "@/lib/categories";
import { getPackages } from "@/lib/packages";

export const metadata: Metadata = {
  title: "Catering Services",
  description:
    "Explore every CaterPro catering category — weddings, corporate lunches, birthdays, outdoor grills and family gatherings — and the packages crafted for each.",
};

interface PackagesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const priceFormatter = new Intl.NumberFormat("en-US");

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const params = await searchParams;
  const rawCategory = typeof params.category === "string" ? params.category : undefined;

  const categories = await getCategories();
  const selectedCategory = rawCategory
    ? categories.find((category) => category.id === rawCategory)
    : undefined;

  const canFilterByCategoryId = selectedCategory
    ? /^[0-9a-f]{24}$/i.test(selectedCategory.id)
    : false;
  const packages = await getPackages(
    selectedCategory && canFilterByCategoryId ? selectedCategory.id : undefined
  );

  const categoryNameById = new Map(
    categories.map((category) => [category.id, category.name])
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/80">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,158,11,0.14),_transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-surface/80 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-saffron-accent shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Catering Services
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
            Every occasion,{" "}
            <span className="italic text-saffron">one thoughtful table.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Browse all of our catering categories — from weddings and corporate lunches to
            birthdays, outdoor grills and family gatherings. Pick an occasion to see the
            packages crafted for it.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Browse categories"
            title={
              <>
                All catering <span className="italic text-saffron">categories</span>
              </>
            }
            description="Every category below is loaded live from CaterPro's catering services catalogue."
          />

          {categories.length > 0 ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  href={`/packages?category=${encodeURIComponent(category.id)}`}
                  active={selectedCategory?.id === category.id}
                />
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-3xl border border-dashed border-line-strong bg-surface/60 p-8 text-center text-sm text-ink-soft">
              No catering categories are available yet. Please check back soon.
            </p>
          )}

          <div className="mt-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow={selectedCategory ? "Filtered packages" : "Available menus"}
                title={
                  selectedCategory ? (
                    <>
                      {selectedCategory.name}{" "}
                      <span className="italic text-saffron">packages</span>
                    </>
                  ) : (
                    <>
                      Packages from our <span className="italic text-saffron">partners</span>
                    </>
                  )
                }
                description={
                  selectedCategory
                    ? `Showing live packages listed under ${selectedCategory.name}.`
                    : "Every package includes its own embedded menu and transparent per-person pricing."
                }
              />
              {selectedCategory ? (
                <Link
                  href="/packages"
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-saffron/50 hover:text-saffron-accent sm:self-auto"
                >
                  Show all categories
                </Link>
              ) : null}
            </div>

            {packages.length > 0 ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => (
                  <article
                    key={pkg.id}
                    className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:border-saffron/30 hover:shadow-warm-lg"
                  >
                    <div className="relative h-48 overflow-hidden bg-cream-warm">
                      <div
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                        style={{
                          backgroundImage: `linear-gradient(180deg, rgba(28,25,23,0) 35%, rgba(28,25,23,0.45) 100%), url(${pkg.image})`,
                        }}
                        role="img"
                        aria-label={`${pkg.name} catering spread`}
                      />
                      {categoryNameById.get(pkg.categoryId) ? (
                        <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
                          {categoryNameById.get(pkg.categoryId)}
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
                            <span className="text-sm font-semibold text-saffron-accent">
                              BDT
                            </span>{" "}
                            {priceFormatter.format(pkg.pricePerPerson)}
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
            ) : (
              <div className="mt-10 flex flex-col items-center rounded-[1.75rem] border border-dashed border-line-strong bg-surface/70 px-6 py-14 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                  <ChefHat className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                  {selectedCategory
                    ? `No ${selectedCategory.name} packages yet`
                    : "Packages are on the way"}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                  Our catering partners are preparing menus for this category. In the
                  meantime, explore another category or check back soon.
                </p>
                {selectedCategory ? (
                  <Link
                    href="/packages"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
                  >
                    Show all categories
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
