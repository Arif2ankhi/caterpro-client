"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  RefreshCw,
  UtensilsCrossed,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PackageCard } from "@/components/packages/PackageCard";
import { fetchPackages, type Package } from "@/lib/packages";

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <article
          key={index}
          aria-hidden="true"
          className="flex animate-pulse flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card"
        >
          <div className="h-52 bg-cream-deep" />
          <div className="flex flex-1 flex-col gap-4 p-6">
            <div className="h-6 w-3/4 rounded-full bg-cream-deep" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded-full bg-cream-deep" />
              <div className="h-3 w-5/6 rounded-full bg-cream-deep" />
            </div>
            <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/80 pt-5">
              <div className="h-8 w-24 rounded-full bg-cream-deep" />
              <div className="h-7 w-28 rounded-full bg-cream-deep" />
            </div>
            <div className="h-11 w-full rounded-full bg-cream-deep" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function FeaturedPackages() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchPackages({ featured: true, limit: 6 }, controller.signal)
      .then((response) => setPackages(response.data.slice(0, 6)))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load featured packages right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [retryKey]);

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

        <div className="mt-10">
          {isLoading ? (
            <FeaturedSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center rounded-[1.75rem] border border-line bg-surface px-6 py-12 text-center shadow-card"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                <AlertCircle className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                Featured menus are taking a short break
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                We couldn&apos;t reach the kitchen just now. You can retry, or browse the
                full collection of live packages instead.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRetryKey((key) => key + 1)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Try again
                </button>
                <Link
                  href="/packages"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-saffron/50"
                >
                  Browse all packages
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : packages.length === 0 ? (
            <div className="flex flex-col items-center rounded-[1.75rem] border border-dashed border-line-strong bg-surface/70 px-6 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                <UtensilsCrossed className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                No featured packages yet
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Our caterers are still preparing their menus. Explore the full package
                collection in the meantime.
              </p>
              <Link
                href="/packages"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white transition hover:bg-saffron-dark"
              >
                Browse all packages
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
