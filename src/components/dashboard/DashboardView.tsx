"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ProfilePhotoPicker } from "@/components/shared/ProfilePhotoPicker";
import { useToast } from "@/components/shared/ToastProvider";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { authClient } from "@/lib/auth-client";

interface DashboardUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  status?: string | null;
}

const roleCopy: Record<string, { label: string; summary: string }> = {
  CUSTOMER: {
    label: "Customer workspace",
    summary:
      "Discover curated catering packages, book your date and pay only after your event is completed.",
  },
  MANAGER: {
    label: "Manager workspace",
    summary:
      "Publish your menus, keep your packages fresh and manage incoming bookings from one calm place.",
  },
  ADMIN: {
    label: "Admin workspace",
    summary:
      "Oversee catering categories, approved partners and the health of the CaterPro marketplace.",
  },
};

export function DashboardView() {
  const router = useRouter();
  const { toast } = useToast();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user as DashboardUser | undefined;
  const redirectedRef = useRef(false);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  useEffect(() => {
    if (isPending || user || redirectedRef.current) return;
    redirectedRef.current = true;
    toast({
      variant: "info",
      title: "Please sign in to continue",
      description: "Your dashboard is available once you sign in to your account.",
    });
    router.replace("/login");
  }, [isPending, router, toast, user]);

  async function handlePhotoChange(next: string | null) {
    if (!user || isSavingPhoto) return;
    setIsSavingPhoto(true);
    try {
      const { error } = await authClient.updateUser({
        image: next,
      });

      if (error) {
        const message =
          error.message || "We couldn't save your photo right now. Please try again.";
        toast({
          variant: "error",
          title: "Photo update failed",
          description: message,
        });
        return;
      }

      await refetch();
      router.refresh();
      toast({
        variant: "success",
        title: next ? "Profile photo updated" : "Profile photo removed",
        description: next
          ? "Your new photo is saved to your account and visible across CaterPro."
          : "Your account is back to its initials avatar.",
      });
    } catch {
      toast({
        variant: "error",
        title: "Photo update failed",
        description: "Something went wrong while saving your photo. Please try again.",
      });
    } finally {
      setIsSavingPhoto(false);
    }
  }

  if (isPending || !user) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm font-medium text-ink-soft shadow-card">
          <Loader2 className="size-4 animate-spin text-saffron-accent" aria-hidden="true" />
          Loading your dashboard...
        </div>
      </section>
    );
  }

  const role = (user.role || "CUSTOMER").toUpperCase();
  const copy = roleCopy[role] ?? roleCopy.CUSTOMER;
  const firstName = user.name?.trim().split(/\s+/)[0] || "friend";

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/80">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,158,11,0.14),_transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-surface/80 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-saffron-accent shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {copy.label}
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Welcome back, <span className="italic text-saffron">{firstName}.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            {copy.summary}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        {/* Profile card */}
        <article className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Your profile
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-soft px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-saffron-accent">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {role}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-cream/60 p-4">
            <UserAvatar name={user.name} image={user.image} className="size-14 text-base" />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-semibold leading-tight text-ink">
                {user.name || "CaterPro member"}
              </p>
              <p className="truncate text-sm text-ink-soft">
                {user.email || "No email on file"}
              </p>
              <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                Status: {(user.status || "active").toUpperCase()}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-line/80 pt-6">
            <p className="text-sm font-semibold text-ink">Profile photo</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Upload a photo from your device for a live preview. It is saved to your account
              for every role — Customer, Manager and Admin.
            </p>
            <div className="mt-4">
              <ProfilePhotoPicker
                name={user.name || "CaterPro member"}
                value={user.image ?? null}
                onChange={handlePhotoChange}
                onError={(message) =>
                  toast({
                    variant: "error",
                    title: "Photo upload failed",
                    description: message,
                  })
                }
                disabled={isSavingPhoto}
                inputId="dashboard-photo"
                helperText="JPG, PNG, WEBP or GIF up to 5 MB. Changes save automatically."
              />
            </div>
            {isSavingPhoto ? (
              <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-ink-soft">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Saving your photo...
              </p>
            ) : null}
          </div>
        </article>

        {/* Quick links */}
        <div className="flex flex-col gap-6">
          <article className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Quick actions
            </h2>
            <div className="mt-5 space-y-3">
              <Link
                href="/packages"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Sparkles className="size-4 text-saffron-accent" aria-hidden="true" />
                  Explore Catering Services
                </span>
                <ArrowUpRight
                  className="size-4 text-ink-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-saffron-accent"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/50 px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-saffron/50 hover:bg-saffron-tint"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ArrowUpRight className="size-4 text-saffron-accent" aria-hidden="true" />
                  Back to Home
                </span>
                <ArrowUpRight
                  className="size-4 text-ink-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-saffron-accent"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

          <article className="rounded-[1.75rem] border border-line bg-surface p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              How CaterPro works for you
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-ink-soft">
              <li className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                Prices are always calculated securely on our side from each package&apos;s
                per-person rate and your guest count.
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                Payment stays locked until your event is marked Completed — no advance or
                partial payments.
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-saffron-accent" aria-hidden="true" />
                Manager and Admin accounts are authorised by an Admin; your profile photo
                follows your account across every role.
              </li>
            </ul>
          </article>
        </div>
      </section>
    </>
  );
}
