"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import {
  PACKAGE_CATEGORIES,
  fetchPackageCategories,
  fetchPackages,
  type Package,
  type PackageListMeta,
  type PackageSort,
} from "@/lib/packages";
import { CreatePackageModal } from "./CreatePackageModal";
import { PackageCard } from "./PackageCard";

const PAGE_SIZE = 6;

const sortOptions: Array<{ value: PackageSort; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const emptyMeta: PackageListMeta = { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 0 };

const selectClass =
  "h-11 w-full appearance-none rounded-2xl border border-line bg-surface px-4 pr-9 text-sm font-medium text-ink outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/15";

function parsePrice(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function getPageNumbers(current: number, total: number): Array<number | string> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));

  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | string> = [];
  let previous = 0;

  for (const page of sorted) {
    if (previous && page - previous > 1) {
      result.push(`ellipsis-${previous}-${page}`);
    }
    result.push(page);
    previous = page;
  }

  return result;
}

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[1.75rem] border border-line bg-surface">
      <div className="h-52 bg-cream-warm" />
      <div className="space-y-3 p-6">
        <div className="h-6 w-2/3 rounded-full bg-cream-deep" />
        <div className="h-3 w-full rounded-full bg-cream-deep" />
        <div className="h-3 w-5/6 rounded-full bg-cream-deep" />
        <div className="mt-6 flex items-center justify-between border-t border-line/80 pt-5">
          <div className="h-8 w-24 rounded-full bg-cream-deep" />
          <div className="h-7 w-28 rounded-full bg-cream-deep" />
        </div>
        <div className="h-11 w-full rounded-full bg-cream-deep" />
      </div>
    </div>
  );
}

export function PackagesView({
  embedded = false,
  allowCreate = true,
}: {
  embedded?: boolean;
  allowCreate?: boolean;
} = {}) {
  const { toast } = useToast();
  const [packages, setPackages] = useState<Package[]>([]);
  const [meta, setMeta] = useState<PackageListMeta>(emptyMeta);
  const [categories, setCategories] = useState<string[]>([...PACKAGE_CATEGORIES]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<PackageSort>("newest");
  const [page, setPage] = useState(1);

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedMin, setDebouncedMin] = useState("");
  const [debouncedMax, setDebouncedMax] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setDebouncedMin(minPrice.trim());
      setDebouncedMax(maxPrice.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPackageCategories(controller.signal).then((names) => {
      if (!controller.signal.aborted) setCategories(names);
    });
    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(null), 6000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    const controller = new AbortController();
    const min = parsePrice(debouncedMin);
    const max = parsePrice(debouncedMax);

    if (min !== undefined && max !== undefined && min > max) {
      setError("Minimum price cannot be greater than maximum price.");
      setPackages([]);
      setMeta(emptyMeta);
      setIsLoading(false);
      return () => controller.abort();
    }

    setIsLoading(true);
    setError(null);

    fetchPackages(
      {
        search: debouncedSearch || undefined,
        category,
        minPrice: min,
        maxPrice: max,
        sort,
        page,
        limit: PAGE_SIZE,
      },
      controller.signal
    )
      .then((result) => {
        setPackages(result.data);
        setMeta(result.meta);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof DOMException && fetchError.name === "AbortError") {
          return;
        }
        setPackages([]);
        setMeta(emptyMeta);
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Could not load packages right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [debouncedSearch, debouncedMin, debouncedMax, category, sort, page, refreshKey]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  const hasActiveFilters = useMemo(
    () =>
      search.trim() !== "" ||
      minPrice.trim() !== "" ||
      maxPrice.trim() !== "" ||
      category !== "All" ||
      sort !== "newest",
    [search, minPrice, maxPrice, category, sort]
  );

  const pages = useMemo(
    () => getPageNumbers(meta.page, meta.totalPages),
    [meta.page, meta.totalPages]
  );

  const categoryFilters = useMemo(() => ["All", ...categories], [categories]);

  function clearFilters() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setCategory("All");
    setSort("newest");
    setDebouncedSearch("");
    setDebouncedMin("");
    setDebouncedMax("");
    setPage(1);
  }

  function handleCategoryChange(nextCategory: string) {
    setCategory(nextCategory);
    setPage(1);
  }

  function handleSortChange(nextSort: PackageSort) {
    setSort(nextSort);
    setPage(1);
  }

  function handleCreated(pkg: Package) {
    setSuccessMessage(`"${pkg.name}" is now live in the Catering Packages catalogue.`);
    clearFilters();
    setRefreshKey((key) => key + 1);
    toast({
      variant: "success",
      title: "Package created",
      description: `${pkg.name} has been saved to MongoDB.`,
    });
  }

  return (
    <>
      {!embedded ? (
        <section className="relative overflow-hidden border-b border-line/80">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,158,11,0.14),_transparent_55%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-surface/80 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-saffron-accent shadow-sm backdrop-blur">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  All Packages
                </span>
                <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
                  Catering packages,{" "}
                  <span className="italic text-saffron">crafted for every table.</span>
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
                  Browse live menus for weddings, corporate lunches, birthdays, outdoor
                  gatherings and family feasts — with transparent per-person pricing and
                  embedded menu details.
                </p>
              </div>

              {allowCreate ? (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-saffron px-6 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron lg:self-auto"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add Package
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <section className={embedded ? "pb-4" : "pb-16 pt-10 sm:pb-20"}>
        <div className={embedded ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
          <div
            className={`${
              embedded ? "relative" : "sticky top-20"
            } z-30 rounded-[1.75rem] border border-line/80 bg-cream/95 p-4 shadow-card backdrop-blur-xl sm:p-5`}
          >
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <label htmlFor="packageSearch" className="sr-only">
                  Search packages by name
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="packageSearch"
                    type="search"
                    placeholder="Search packages by name..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="h-11 w-full rounded-2xl border border-line bg-surface pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-3">
                <div>
                  <label htmlFor="minPrice" className="sr-only">
                    Minimum price in BDT
                  </label>
                  <input
                    id="minPrice"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="Min BDT"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    className="h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                  />
                </div>
                <div>
                  <label htmlFor="maxPrice" className="sr-only">
                    Maximum price in BDT
                  </label>
                  <input
                    id="maxPrice"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="Max BDT"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    className="h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="packageSort" className="sr-only">
                  Sort packages
                </label>
                <div className="relative">
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <select
                    id="packageSort"
                    value={sort}
                    onChange={(event) => handleSortChange(event.target.value as PackageSort)}
                    className={`${selectClass} pl-11`}
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink-soft transition hover:border-saffron/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {categoryFilters.map((filter) => {
                const active = category === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => handleCategoryChange(filter)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                        : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          {successMessage ? (
            <div
              role="status"
              className="mt-6 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>{successMessage}</p>
            </div>
          ) : null}

          <div ref={resultsRef} className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-soft">
              {isLoading
                ? "Loading packages..."
                : `Showing ${packages.length} of ${meta.total} packages`}
            </p>
            {meta.totalPages > 1 ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Page {meta.page} of {meta.totalPages}
              </p>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </span>
              <button
                type="button"
                onClick={() => setRefreshKey((key) => key + 1)}
                className="shrink-0 rounded-full border border-red-300 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] transition hover:bg-red-100 dark:border-red-400/40 dark:hover:bg-red-500/20"
              >
                Try again
              </button>
            </div>
          ) : null}

          {isLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: PAGE_SIZE }, (_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : packages.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-[1.75rem] border border-dashed border-line-strong bg-surface/70 px-6 py-16 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                <PackageOpen className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
                No packages match your filters
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Try a different search term, widen the price range, or clear the filters to
                see every available catering package.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
              >
                Clear Filters
              </button>
            </div>
          )}

          {!isLoading && meta.totalPages > 1 ? (
            <nav
              aria-label="Packages pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={meta.page <= 1}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-saffron/40 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </button>

              {pages.map((item) =>
                typeof item === "number" ? (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    aria-current={item === meta.page ? "page" : undefined}
                    className={`grid size-10 place-items-center rounded-full border text-sm font-semibold transition ${
                      item === meta.page
                        ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                        : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                    }`}
                  >
                    {item}
                  </button>
                ) : (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="grid size-10 place-items-center text-sm text-ink-muted"
                  >
                    &hellip;
                  </span>
                )
              )}

              <button
                type="button"
                onClick={() => setPage((current) => Math.min(meta.totalPages, current + 1))}
                disabled={meta.page >= meta.totalPages}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-saffron/40 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </div>
      </section>

      {allowCreate ? (
        <CreatePackageModal
          open={isModalOpen}
          categories={categories}
          onClose={() => setIsModalOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}
    </>
  );
}
