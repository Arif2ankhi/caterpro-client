"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "./ToastProvider";
import { UserAvatar } from "./UserAvatar";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Catering Packages", href: "/packages" },
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getRoleLabel(role?: string | null): string {
  return (role || "CUSTOMER").toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [openDrawerPath, setOpenDrawerPath] = useState<string | null>(null);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const isDrawerOpen = openDrawerPath === pathname;
  const isUserMenuOpen = openMenuPath === pathname;
  const user = session?.user as SessionUser | undefined;
  const roleLabel = getRoleLabel(user?.role);
  const dashboardActive = isActivePath(pathname, "/dashboard");

  function closeDrawer() {
    setOpenDrawerPath(null);
  }

  function closeUserMenu() {
    setOpenMenuPath(null);
  }

  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDrawerPath(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isUserMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!userMenuRef.current?.contains(event.target as Node)) {
        setOpenMenuPath(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenuPath(null);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isUserMenuOpen]);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast({
          variant: "error",
          title: "Sign out failed",
          description:
            error.message || "We couldn't sign you out right now. Please try again.",
        });
        return;
      }

      closeUserMenu();
      closeDrawer();
      await refetch();
      toast({
        variant: "success",
        title: "You have been signed out.",
        description: "See you at your next gathering!",
      });
      if (pathname.startsWith("/dashboard")) router.push("/");
      router.refresh();
    } catch {
      toast({
        variant: "error",
        title: "Sign out failed",
        description: "Something went wrong while signing out. Please try again.",
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            className="hidden items-center gap-1 rounded-full border border-line/80 bg-surface/60 p-1.5 shadow-sm lg:flex"
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-saffron-soft text-saffron-accent"
                      : "text-ink-soft hover:bg-surface hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right side, exact order: Dashboard → theme toggle → auth section */}
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/dashboard"
              aria-current={dashboardActive ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm font-semibold transition ${
                dashboardActive
                  ? "bg-saffron-soft text-saffron-accent"
                  : "text-ink-soft hover:bg-surface hover:text-ink"
              }`}
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Dashboard
            </Link>

            <ThemeToggle />

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenuPath(isUserMenuOpen ? null : pathname)
                  }
                  aria-haspopup="menu"
                  aria-expanded={isUserMenuOpen}
                  className="flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1 pl-1 pr-2.5 text-left transition hover:border-saffron/50"
                >
                  <UserAvatar
                    name={user.name}
                    image={user.image}
                    className="size-8 text-xs"
                  />
                  <span className="max-w-[8.5rem] truncate text-sm font-semibold text-ink">
                    {user.name || "Account"}
                  </span>
                  <ChevronDown
                    className={`size-4 text-ink-muted transition-transform duration-200 ${
                      isUserMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isUserMenuOpen ? (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-72 overflow-hidden rounded-2xl border border-line bg-surface shadow-warm-lg"
                  >
                    <div className="flex items-center gap-3 border-b border-line bg-cream/60 p-4">
                      <UserAvatar
                        name={user.name}
                        image={user.image}
                        className="size-12 text-sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-semibold leading-tight text-ink">
                          {user.name || "CaterPro member"}
                        </p>
                        <p className="truncate text-xs text-ink-soft">
                          {user.email || "No email on file"}
                        </p>
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-saffron-soft px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-saffron-accent">
                          <ShieldCheck className="size-3" aria-hidden="true" />
                          {roleLabel}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 p-2">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={closeUserMenu}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-cream hover:text-ink"
                      >
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        Go to Dashboard
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-500/10"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        {isSigningOut ? "Signing out..." : "Sign Out"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : isPending ? (
              <span
                className="h-10 w-36 animate-pulse rounded-full bg-line/60"
                aria-hidden="true"
              />
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-surface hover:text-ink"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(217,119,6,0.9)] transition-colors hover:bg-saffron-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
                >
                  Register
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile controls: theme toggle + menu */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle className="size-10" />
            <button
              type="button"
              onClick={() => setOpenDrawerPath(pathname)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-saffron/50 hover:text-saffron-accent"
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-navigation"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${
          isDrawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isDrawerOpen}
        inert={!isDrawerOpen}
      >
        <div
          onClick={closeDrawer}
          className={`absolute inset-0 bg-night/45 backdrop-blur-sm transition-opacity duration-300 ${
            isDrawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-cream shadow-2xl transition-transform duration-300 ease-out ${
            isDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <BrandLogo />
            <button
              type="button"
              onClick={closeDrawer}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-saffron/50 hover:text-saffron-accent"
              aria-label="Close navigation menu"
              autoFocus={isDrawerOpen}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto">
            <nav className="flex flex-col gap-1 px-4 py-5" aria-label="Mobile">
              {navLinks.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeDrawer}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium transition ${
                      active
                        ? "bg-saffron-soft text-saffron-accent"
                        : "text-ink hover:bg-surface"
                    }`}
                  >
                    {link.label}
                    <ArrowUpRight className="size-4 opacity-50" aria-hidden="true" />
                  </Link>
                );
              })}

              <Link
                href="/dashboard"
                onClick={closeDrawer}
                className={`mt-2 flex items-center gap-2.5 rounded-2xl px-4 py-3.5 text-base font-semibold transition ${
                  dashboardActive
                    ? "bg-saffron-soft text-saffron-accent"
                    : "text-ink hover:bg-surface"
                }`}
              >
                <LayoutDashboard className="size-5" aria-hidden="true" />
                Dashboard
              </Link>
            </nav>

            <div className="mt-auto space-y-3 border-t border-line bg-surface/60 p-6">
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
                    <UserAvatar
                      name={user.name}
                      image={user.image}
                      className="size-11 text-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {user.name || "CaterPro member"}
                      </p>
                      <p className="truncate text-xs text-ink-soft">
                        {user.email || "No email on file"}
                      </p>
                    </div>
                    <span className="rounded-full bg-saffron-soft px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.12em] text-saffron-accent">
                      {roleLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {isSigningOut ? "Signing out..." : "Sign Out"}
                  </button>
                </>
              ) : isPending ? (
                <div className="space-y-2" aria-hidden="true">
                  <div className="h-12 w-full animate-pulse rounded-full bg-line/60" />
                  <div className="h-12 w-full animate-pulse rounded-full bg-line/60" />
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeDrawer}
                    className="flex h-12 w-full items-center justify-center rounded-full border border-line bg-surface text-sm font-semibold text-ink transition hover:border-saffron/50 hover:text-saffron-accent"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeDrawer}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-saffron text-sm font-semibold text-white transition hover:bg-saffron-dark"
                  >
                    Register
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                  <p className="pt-1 text-center text-xs text-ink-muted">
                    New accounts start as Customer.
                  </p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
