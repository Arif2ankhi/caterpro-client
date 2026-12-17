import { SectionHeading } from "@/components/shared/SectionHeading";
import { CategoryCard } from "@/components/shared/CategoryCard";
import { getCategories } from "@/lib/categories";

export async function PopularCategories() {
  const categories = await getCategories();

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

        {categories.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                href={`/packages?category=${encodeURIComponent(category.id)}`}
              />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-3xl border border-dashed border-line-strong bg-surface/60 p-8 text-center text-sm text-ink-soft">
            Catering categories will appear here as soon as they are added.
          </p>
        )}
      </div>
    </section>
  );
}
