"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarRange,
  ChefHat,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  ReceiptText,
  Tags,
  UserCheck,
  UserCog,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { authClient } from "@/lib/auth-client";

export type DashboardRole = "CUSTOMER" | "MANAGER" | "ADMIN";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface ShellUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  status?: string | null;
}

const roleConfig: Record<
  DashboardRole,
  {
    title: string;
    subtitle: string;
    badge: string;
    homeHref: string;
    profileHref: string | null;
    nav: NavItem[];
  }
> = {
  CUSTOMER: {
    title: "Customer Dashboard",
    subtitle: "Plan events, follow bookings and pay after completion.",
    badge: "Customer",
    homeHref: "/dashboard/customer",
    profileHref: "/dashboard/customer/profile",
    nav: [
      { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard, exact: true },
      {
        label: "Explore All Packages",
        href: "/dashboard/customer/packages",
        icon: UtensilsCrossed,
      },
      {
        label: "My Bookings",
        href: "/dashboard/customer/bookings",
        icon: CalendarCheck,
      },
      {
        label: "CaterPro Assistant",
        href: "/dashboard/assistant",
        icon: MessageCircle,
      },
      {
        label: "Profile Management",
        href: "/dashboard/customer/profile",
        icon: UserCog,
      },
    ],
  },
  MANAGER: {
    title: "Manager Dashboard",
    subtitle: "Publish menus, run confirmed events and track revenue.",
    badge: "Manager",
    homeHref: "/dashboard/manager",
    profileHref: "/dashboard/manager/profile",
    nav: [
      { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard, exact: true },
      { label: "Manage Packages", href: "/dashboard/manager/packages", icon: Package },
      { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: Inbox },
      { label: "Confirmed Events", href: "/dashboard/manager/events", icon: CalendarRange },
      { label: "Payments & Revenue", href: "/dashboard/manager/payments", icon: Wallet },
      {
        label: "CaterPro Assistant",
        href: "/dashboard/assistant",
        icon: MessageCircle,
      },
      {
        label: "Profile Management",
        href: "/dashboard/manager/profile",
        icon: UserCog,
      },
    ],
  },
  ADMIN: {
    title: "Admin Dashboard",
    subtitle: "Govern users, menus, bookings and platform revenue.",
    badge: "Admin",
    homeHref: "/dashboard/admin",
    profileHref: null,
    nav: [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
      { label: "Manage Managers", href: "/dashboard/admin/managers", icon: UserCheck },
      { label: "Manage Customers", href: "/dashboard/admin/customers", icon: Users },
      { label: "Manage Packages", href: "/dashboard/admin/packages", icon: Package },
      { label: "Manage Categories", href: "/dashboard/admin/categories", icon: Tags },
      { label: "Manage Bookings", href: "/dashboard/admin/bookings", icon: CalendarRange },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
      {
        label: "CaterPro Assistant",
        href: "/dashboard/assistant",
        icon: MessageCircle,
      },
    ],
  },
};

const badgeTone: Record<DashboardRole, string> = {
  CUSTOMER:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300",
  MANAGER:
    "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-400/30 dark:bg-teal-500/10 dark:text-teal-300",
  ADMIN:
    "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-400/30 dark:bg-violet-500/10 dark:text-violet-300",
};

const COLLAPSE_KEY = "caterpro-dashboard-sidebar-collapsed";

export function DashboardShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as ShellUser | undefined;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const config = roleConfig[role];
  const displayName = user?.name?.trim() || "";
  const actualRole = String(user?.role || "CUSTOMER").toUpperCase();
  const userStatus = String(user?.status || "active").toLowerCase();
  const isAuthorized = Boolean(user) && actualRole === role && userStatus === "active";

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (actualRole !== role) {
      const nextRole = ["CUSTOMER", "MANAGER", "ADMIN"].includes(actualRole)
        ? actualRole.toLowerCase()
        : "customer";
      router.replace(`/dashboard/${nextRole}`);
      return;
    }
    if (userStatus !== "active") {
      void authClient
        .signOut()
        .finally(() => window.location.replace("/login"));
    }
  }, [actualRole, isPending, role, router, user, userStatus]);

  useEffect(() => {
    if (!profileOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage access errors.
      }
      return next;
    });
  }

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setProfileOpen(false);
            window.location.replace("/login");
          },
        },
      });

      if (error) {
        toast({
          variant: "error",
          title: "Sign out failed",
          description:
            error.message || "We could not sign you out. Please try again.",
        });
        setIsSigningOut(false);
      }
    } catch {
      toast({
        variant: "error",
        title: "Sign out failed",
        description: "We could not sign you out. Please try again.",
      });
      setIsSigningOut(false);
    }
  }

  function isNavActive(item: NavItem): boolean {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const navItems = useMemo(() => config.nav, [config.nav]);

  function renderNav(compact: boolean) {
    return (
      <nav aria-label={`${config.title} navigation`} className="space-y-1.5">
        {navItems.map((item) => {
          const active = isNavActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={compact ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm transition ${
                compact ? "justify-center px-0" : ""
              } ${
                active
                  ? "bg-amber-50 text-amber-800 font-medium"
                  : "text-ink-soft hover:bg-cream hover:text-ink"
              }`}
            >
              <Icon
                className={`size-4.5 shrink-0 ${
                  active
                    ? "text-amber-700"
                    : "text-ink-muted transition group-hover:text-saffron-accent"
                }`}
                aria-hidden="true"
              />
              {!compact ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    );
  }

  function renderSidebarInner(compact: boolean, showClose: boolean) {
    return (
      <>
        <div
          className={`flex h-20 shrink-0 items-center border-b border-line ${
            compact ? "justify-center px-3" : "justify-between gap-2 px-5"
          }`}
        >
          <Link
            href={config.homeHref}
            className="group flex items-center gap-2.5"
            aria-label={`${config.badge} dashboard home`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-saffron to-saffron-dark text-white shadow-[0_10px_22px_-10px_rgba(217,119,6,0.85)] transition-transform duration-300 group-hover:-rotate-6">
              <ChefHat className="size-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            {!compact ? (
              <span className="flex min-w-0 flex-col leading-none">
                <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink">
                  Cater<span className="text-saffron">Pro</span>
                </span>
                <span className="mt-1 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-ink-muted">
                  {config.badge} workspace
                </span>
              </span>
            ) : null}
          </Link>
          {showClose && !compact ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="grid size-9 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className={compact ? "px-3 pt-4" : "px-5 pt-5"}>
          {!compact ? (
            <div className="rounded-2xl border border-line bg-cream/70 px-4 py-3">
              <p className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-saffron-accent">
                <span
                  className={`inline-block size-1.5 rounded-full ${
                    role === "CUSTOMER"
                      ? "bg-saffron"
                      : role === "MANAGER"
                        ? "bg-teal-600"
                        : "bg-violet-600"
                  }`}
                  aria-hidden="true"
                />
                {config.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {config.subtitle}
              </p>
            </div>
          ) : (
            <span
              className={`mx-auto flex w-fit rounded-full border px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] ${badgeTone[role]}`}
            >
              {config.badge.slice(0, 3)}
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNav(compact)}</div>

        <div className="border-t border-line p-3">
          {compact ? (
            <div className="flex justify-center">
              <UserAvatar
                name={user?.name}
                image={user?.image}
                className="size-9 text-xs"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-cream/60 p-3">
              <UserAvatar
                name={user?.name}
                image={user?.image}
                className="size-10 text-xs"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {user?.name || "CaterPro member"}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  {user?.email || config.badge}
                </p>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  if (isPending || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm font-medium text-ink-soft shadow-card">
          <Loader2 className="size-4 animate-spin text-saffron-accent" aria-hidden="true" />
          {isPending ? "Loading your workspace…" : "Checking access…"}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      {/* Desktop sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-300 lg:flex ${
          collapsed ? "w-[5.25rem]" : "w-72"
        }`}
      >
        {renderSidebarInner(collapsed, false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-night/55 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[19rem] max-w-[86vw] flex-col border-r border-line bg-surface shadow-warm-lg">
            {renderSidebarInner(false, true)}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-cream/90 px-4 backdrop-blur-xl sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="grid size-10 place-items-center rounded-2xl border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink lg:hidden"
          >
            <Menu className="size-4.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden size-10 place-items-center rounded-2xl border border-line bg-surface text-ink-soft transition hover:border-saffron/40 hover:text-ink lg:grid"
          >
            {collapsed ? (
              <ChevronsRight className="size-4.5" aria-hidden="true" />
            ) : (
              <ChevronsLeft className="size-4.5" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {displayName ? (
                <>
                  Welcome back,{" "}
                  <span className="font-semibold text-saffron-accent">
                    {displayName}
                  </span>
                </>
              ) : (
                config.title
              )}
            </p>
            <p className="hidden truncate text-xs text-ink-muted sm:block">
              {config.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label="Sign out"
            title="Sign out"
            className="grid size-10 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-ink-soft transition hover:border-red-200 hover:text-red-600 disabled:opacity-60 dark:hover:border-red-400/40 dark:hover:text-red-400"
          >
            {isSigningOut ? (
              <Loader2 className="size-4.5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4.5" aria-hidden="true" />
            )}
          </button>

          <div className="relative shrink-0" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              className="flex h-10 items-center gap-2 rounded-2xl border border-line bg-surface pl-1.5 pr-2.5 text-left transition hover:border-saffron/40"
            >
              <UserAvatar
                name={user?.name}
                image={user?.image}
                className="size-7 text-[0.62rem]"
              />
              <span className="hidden max-w-[9rem] sm:block">
                <span className="block truncate text-xs font-semibold leading-tight text-ink">
                  {user?.name || "Member"}
                </span>
                <span className="block truncate text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  {config.badge}
                </span>
              </span>
              <ChevronDown
                className={`size-3.5 text-ink-muted transition ${profileOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {profileOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-line bg-surface shadow-warm-lg"
              >
                <div className="border-b border-line bg-cream/60 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user?.name || "CaterPro member"}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {user?.email || "No email on file"}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] ${badgeTone[role]}`}
                  >
                    {config.badge} account
                  </span>
                </div>
                <div className="p-2">
                  {config.profileHref ? (
                    <Link
                      href={config.profileHref}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-cream hover:text-ink"
                    >
                      <UserCog className="size-4 text-saffron-accent" aria-hidden="true" />
                      Profile Management
                    </Link>
                  ) : (
                    <Link
                      href={config.homeHref}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-cream hover:text-ink"
                    >
                      <LayoutDashboard
                        className="size-4 text-saffron-accent"
                        aria-hidden="true"
                      />
                      Dashboard Overview
                    </Link>
                  )}
                  <Link
                    href="/"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-cream hover:text-ink"
                  >
                    <ChefHat className="size-4 text-saffron-accent" aria-hidden="true" />
                    Back to CaterPro Home
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    {isSigningOut ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="size-4" aria-hidden="true" />
                    )}
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
