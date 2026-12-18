"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Cake,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Clock,
  Coffee,
  CreditCard,
  Heart,
  Leaf,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Salad,
  ShieldCheck,
  Soup,
  Sparkles,
  Store,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { fetchPackageById, type PackageDetails } from "@/lib/packages";

const priceFormatter = new Intl.NumberFormat("en-US");

type LoadStatus = "loading" | "ready" | "notfound" | "error";

const categoryIcons: Record<string, LucideIcon> = {
  Starter: Salad,
  "Main Course": UtensilsCrossed,
  Dessert: Cake,
  Beverage: Coffee,
  Side: Soup,
  Grill: ChefHat,
  Salad: Leaf,
};

function categoryIcon(category: string): LucideIcon {
  return categoryIcons[category] ?? Heart;
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-4 w-44 animate-pulse rounded-full bg-cream-deep" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className="h-[300px] animate-pulse rounded-[2rem] bg-cream-deep sm:h-[420px] lg:h-[540px]" />
        </div>
        <div className="lg:col-span-5">
          <div className="space-y-4 rounded-[1.75rem] border border-line bg-surface p-7">
            <div className="h-6 w-24 animate-pulse rounded-full bg-cream-deep" />
            <div className="h-10 w-3/4 animate-pulse rounded-full bg-cream-deep" />
            <div className="h-4 w-full animate-pulse rounded-full bg-cream-deep" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-cream-deep" />
            <div className="h-20 w-full animate-pulse rounded-2xl bg-cream-deep" />
            <div className="h-12 w-full animate-pulse rounded-full bg-cream-deep" />
          </div>
        </div>
      </div>
      <div className="mt-16 space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-full bg-cream-deep" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-[1.75rem] border border-line bg-surface"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MessageState({
  variant,
  message,
  onRetry,
}: {
  variant: "notfound" | "error";
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-line-strong bg-surface/80 px-6 py-16 text-center shadow-card">
        <span className="grid size-16 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
          <ChefHat className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-ink">
          {variant === "notfound" ? "Package not found" : "Couldn't load this package"}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{message}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-saffron/40"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </button>
          ) : null}
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(217,119,6,0.9)] transition hover:bg-saffron-dark"
          >
            Browse all packages
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PackageDetailsView({ packageId }: { packageId: string }) {
  const { toast } = useToast();
  const [pkg, setPkg] = useState<PackageDetails | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const [guests, setGuests] = useState("");
  const [menuFilter, setMenuFilter] = useState("All");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [bookingNotice, setBookingNotice] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setErrorMessage(null);

    fetchPackageById(packageId, controller.signal)
      .then((data) => {
        if (!data) {
          setPkg(null);
          setStatus("notfound");
          return;
        }
        setPkg(data);
        setGuests(String(data.minGuests));
        setMenuFilter("All");
        setSelectedImage(data.image);
        setBookingNotice(false);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not reach the CaterPro API right now."
        );
        setStatus("error");
      });

    return () => controller.abort();
  }, [packageId, retryKey]);

  const gallery = useMemo(() => {
    if (!pkg) return [];
    const seen = new Set<string>();
    for (const image of [pkg.image, ...(pkg.images ?? [])]) {
      if (image) seen.add(image);
    }
    return [...seen];
  }, [pkg]);

  const normalizedMenu = useMemo(
    () =>
      (pkg?.menuItems ?? []).map((item) => ({
        ...item,
        category: item.category?.trim() || "Chef's Selection",
      })),
    [pkg]
  );

  const menuCategories = useMemo(() => {
    const unique = new Set(normalizedMenu.map((item) => item.category));
    return ["All", ...unique];
  }, [normalizedMenu]);

  const visibleMenu = useMemo(
    () =>
      menuFilter === "All"
        ? normalizedMenu
        : normalizedMenu.filter((item) => item.category === menuFilter),
    [normalizedMenu, menuFilter]
  );

  const guestNumber = Number(guests);
  const hasValidGuestCount =
    guests.trim() !== "" && Number.isFinite(guestNumber) && guestNumber > 0;
  const estimatedTotal =
    pkg && hasValidGuestCount ? Math.round(guestNumber * pkg.pricePerPerson) : 0;
  const belowMinimum = Boolean(
    pkg && hasValidGuestCount && guestNumber < pkg.minGuests
  );

  if (status === "loading") return <DetailsSkeleton />;

  if (status === "notfound") {
    return (
      <MessageState
        variant="notfound"
        message="This catering package may have been removed or the link is no longer valid. Explore our other curated menus instead."
      />
    );
  }

  if (status === "error" || !pkg) {
    return (
      <MessageState
        variant="error"
        message={
          errorMessage ??
          "We couldn't load this package. Please check your connection and try again."
        }
        onRetry={() => setRetryKey((key) => key + 1)}
      />
    );
  }

  const activeImage =
    selectedImage && gallery.includes(selectedImage) ? selectedImage : pkg.image;
  const manager = pkg.managerInfo;
  const businessName = manager?.businessName || "CaterPro Partner Kitchen";
  const managerName = manager?.name || "CaterPro Catering Team";
  const managerExperience =
    manager?.description ||
    "An experienced catering partner crafting generous menus for weddings, corporate events and family gatherings across Dhaka.";

  function handleBookClick() {
    setBookingNotice(true);
    toast({
      variant: "info",
      title: "Booking module coming soon",
      description: `Online booking for ${pkg!.name} will be available shortly. No payment has been taken.`,
    });
  }

  function adjustGuests(delta: number) {
    const base = hasValidGuestCount ? guestNumber : pkg!.minGuests;
    const next = Math.max(1, Math.round(base + delta));
    setGuests(String(next));
  }

  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,158,11,0.13),_transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-3">
          <Link
            href="/packages"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface/80 px-4 py-2 text-sm font-semibold text-ink shadow-sm backdrop-blur transition hover:border-saffron/50 hover:text-saffron-accent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to all packages
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted"
          >
            <Link href="/" className="transition hover:text-saffron-accent">
              Home
            </Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link href="/packages" className="transition hover:text-saffron-accent">
              Packages
            </Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="max-w-[16rem] truncate text-ink-soft sm:max-w-md" aria-current="page">
              {pkg.name}
            </span>
          </nav>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Hero media */}
          <div className="lg:col-span-7">
            <div className="relative h-[300px] overflow-hidden rounded-[2rem] border border-line bg-cream-warm shadow-card sm:h-[420px] lg:h-[540px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt={`${pkg.name} catering spread`}
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/45 via-transparent to-transparent"
                aria-hidden="true"
              />

              <span className="absolute left-5 top-5 rounded-full border border-white/40 bg-white/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">
                {pkg.category}
              </span>

              {pkg.isMostRequested ? (
                <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-saffron px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-white shadow-[0_12px_26px_-12px_rgba(217,119,6,0.95)]">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Most requested
                </span>
              ) : null}
            </div>

            {gallery.length > 1 ? (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {gallery.map((image) => {
                  const active = image === activeImage;
                  return (
                    <button
                      key={image}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label="View package image"
                      aria-pressed={active}
                      className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                        active
                          ? "border-saffron ring-4 ring-saffron/15"
                          : "border-line hover:border-saffron/40"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Booking summary */}
          <div className="lg:col-span-5">
            <aside className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-7 lg:sticky lg:top-28">
              <span className="inline-flex rounded-full bg-saffron-soft px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-saffron-accent">
                {pkg.category}
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
                {pkg.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {pkg.description}
              </p>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line/80 pt-6">
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
                    Per person
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-ink">
                    <span className="text-base font-semibold text-saffron-accent">
                      BDT
                    </span>{" "}
                    {priceFormatter.format(pkg.pricePerPerson)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-2 text-xs font-semibold text-ink-soft">
                  <Users className="size-3.5 text-saffron-accent" aria-hidden="true" />
                  Min. {pkg.minGuests} guests
                </span>
              </div>

              <div className="mt-5 rounded-2xl border border-line/80 bg-cream p-4">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="estimatedGuests"
                    className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Estimated Total
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustGuests(-1)}
                      aria-label="Decrease guest count"
                      className="grid size-8 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink"
                    >
                      <span aria-hidden="true">−</span>
                    </button>
                    <input
                      id="estimatedGuests"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={guests}
                      onChange={(event) => setGuests(event.target.value)}
                      className="h-9 w-20 rounded-full border border-line bg-surface px-3 text-center text-sm font-semibold text-ink outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                    />
                    <button
                      type="button"
                      onClick={() => adjustGuests(1)}
                      aria-label="Increase guest count"
                      className="grid size-8 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink"
                    >
                      <span aria-hidden="true">+</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <p className="text-xs text-ink-muted">
                    {hasValidGuestCount
                      ? `${guestNumber.toLocaleString("en-US")} guests × BDT ${priceFormatter.format(pkg.pricePerPerson)}`
                      : "Enter a guest count to estimate"}
                  </p>
                  <p className="font-display text-2xl font-semibold text-ink">
                    <span className="text-sm font-semibold text-saffron-accent">BDT</span>{" "}
                    {priceFormatter.format(estimatedTotal)}
                  </p>
                </div>

                {belowMinimum ? (
                  <p className="mt-2 text-xs font-semibold text-saffron-accent">
                    This package requires at least {pkg.minGuests} guests.
                  </p>
                ) : null}

                <p className="mt-3 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-ink-muted">
                  <Clock className="mt-0.5 size-3.5 shrink-0 text-saffron-accent" aria-hidden="true" />
                  Full payment is unlocked only after event completion.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookClick}
                className="group mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-saffron px-5 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
              >
                Book This Package
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              {bookingNotice ? (
                <div
                  role="status"
                  className="mt-4 rounded-2xl border border-saffron/25 bg-saffron-tint p-3.5 text-xs leading-relaxed text-saffron-accent"
                >
                  Online booking for this package is coming next — no payment is taken now.
                  You’ll be able to choose your event date, venue and guest count shortly.
                </div>
              ) : null}

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <ShieldCheck className="size-3.5 text-saffron-accent" aria-hidden="true" />
                Pay only after your event is completed
              </p>
            </aside>
          </div>
        </div>

        {/* Included menu */}
        <section className="mt-16 sm:mt-20" aria-labelledby="included-menu-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
                <span className="h-px w-6 bg-saffron" aria-hidden="true" />
                Included menu
              </span>
              <h2
                id="included-menu-title"
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              >
                What&apos;s Included in{" "}
                <span className="italic text-saffron">This Menu</span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
                Every dish below is part of this package. Menus are prepared fresh for your
                event and can be discussed with the caterer after booking.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-saffron/20 bg-saffron-tint px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-saffron-accent">
              <UtensilsCrossed className="size-3.5" aria-hidden="true" />
              {normalizedMenu.length} {normalizedMenu.length === 1 ? "dish" : "dishes"}
            </span>
          </div>

          {normalizedMenu.length > 0 ? (
            <>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {menuCategories.map((category) => {
                  const active = menuFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setMenuFilter(category)}
                      aria-pressed={active}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-saffron bg-saffron text-white shadow-[0_10px_22px_-12px_rgba(217,119,6,0.9)]"
                          : "border-line bg-surface text-ink-soft hover:border-saffron/40 hover:text-ink"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
                {visibleMenu.map((item, index) => {
                  const Icon = categoryIcon(item.category);
                  return (
                    <article
                      key={`${item.name}-${index}`}
                      className="group overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:border-saffron/30 hover:shadow-warm-lg"
                    >
                      <div className="relative h-44 overflow-hidden bg-cream-warm">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="pattern-dots flex h-full w-full items-center justify-center bg-gradient-to-br from-saffron-tint via-cream to-saffron-soft">
                            <span className="grid size-16 place-items-center rounded-2xl border border-saffron/20 bg-surface/80 text-saffron-accent shadow-sm backdrop-blur">
                              <Icon className="size-7" aria-hidden="true" />
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                            {item.name}
                          </h3>
                          <span className="rounded-full bg-saffron-soft px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-saffron-accent">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                          {item.description ||
                            "Prepared fresh with seasonal ingredients for your event."}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-8 flex flex-col items-center rounded-[1.75rem] border border-dashed border-line-strong bg-surface/70 px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                <ChefHat className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                Menu details are being finalized
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
                Detailed menu items are being finalized by the caterer — contact or request a
                booking to confirm exact dishes.
              </p>
            </div>
          )}
        </section>

        {/* Details row */}
        <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2" aria-label="Package details">
          <article className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                Additional Package Information
              </h2>
            </div>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex gap-3">
                <ChefHat className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-ink">Service style</dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-soft">
                    Buffet or seated service coordinated with the caterer to suit your venue
                    and guest flow.
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Store className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-ink">Setup &amp; delivery</dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-soft">
                    Delivery, chafing dishes and on-site setup are arranged directly with the
                    caterer for your event.
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Leaf className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-ink">Dietary flexibility</dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-soft">
                    Vegetarian and mild-spice adjustments are available on request when you
                    confirm your booking.
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-ink">Cancellation policy</dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-soft">
                    <span className="font-semibold text-ink">Pending</span> bookings can be
                    cancelled from your account before the caterer confirms them.
                  </dd>
                </div>
              </div>
              {pkg.additionalInfo ? (
                <div className="flex gap-3">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Note from the caterer</dt>
                    <dd className="mt-0.5 leading-relaxed text-ink-soft">
                      {pkg.additionalInfo}
                    </dd>
                  </div>
                </div>
              ) : null}
            </dl>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-saffron/25 bg-saffron-tint p-4">
              <CreditCard className="mt-0.5 size-5 shrink-0 text-saffron-accent" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-accent">
                  Payment rule
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  No advance deposit — pay in full via Stripe only after your event is marked{" "}
                  <span className="font-semibold">Completed</span>.
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-2xl bg-saffron-soft text-saffron-accent">
                  <Store className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Your Catering Partner
                </h2>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Verified
              </span>
            </div>

            <div className="mt-6 rounded-2xl border border-line/80 bg-cream p-5">
              <p className="font-display text-2xl font-semibold tracking-tight text-ink">
                {businessName}
              </p>
              <p className="mt-1 text-sm font-semibold text-saffron-accent">{managerName}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {managerExperience}
              </p>
            </div>

            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <span className="text-ink-soft">
                  <span className="block text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
                    Email
                  </span>
                  {manager?.email || "Shared once your booking is confirmed"}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <span className="text-ink-soft">
                  <span className="block text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
                    Phone
                  </span>
                  {manager?.phone || "Shared once your booking is confirmed"}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                <span className="text-ink-soft">
                  <span className="block text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
                    Service area
                  </span>
                  {manager?.address || "Confirmed with the caterer when you book"}
                </span>
              </li>
            </ul>

            <div className="mt-6 flex items-start gap-2 border-t border-line/80 pt-5 text-xs leading-relaxed text-ink-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
              Every CaterPro partner is reviewed for food quality, hygiene and reliable event
              service before their menus go live.
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
