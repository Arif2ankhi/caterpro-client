"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            className="hidden items-center gap-1 rounded-full border border-line/80 bg-white/60 p-1.5 shadow-sm lg:flex"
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
                      ? "bg-saffron-soft text-saffron-dark"
                      : "text-ink-soft hover:bg-white hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-1.5 lg:flex">
            <Link
              href="/login"
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-white hover:text-saffron-dark"
            >
              Login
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

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-saffron/50 hover:text-saffron-dark lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div
          onClick={() => setIsOpen(false)}
          className={`absolute inset-0 bg-ink/45 backdrop-blur-sm transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-cream shadow-2xl transition-transform duration-300 ease-out ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <BrandLogo />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-saffron/50 hover:text-saffron-dark"
              aria-label="Close navigation menu"
              autoFocus={isOpen}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5" aria-label="Mobile">
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium transition ${
                    active
                      ? "bg-saffron-soft text-saffron-dark"
                      : "text-ink hover:bg-white"
                  }`}
                >
                  {link.label}
                  <ArrowUpRight className="size-4 opacity-50" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-line bg-white/70 p-6">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="flex h-12 w-full items-center justify-center rounded-full border border-line bg-white text-sm font-semibold text-ink transition hover:border-saffron/50 hover:text-saffron-dark"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setIsOpen(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-saffron text-sm font-semibold text-white transition hover:bg-saffron-dark"
            >
              Register
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <p className="pt-1 text-center text-xs text-ink-muted">
              New accounts start as Customer.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
