import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-cream">
      <div
        className="pointer-events-none absolute -left-32 top-[-10rem] size-[26rem] rounded-full bg-saffron/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-[-8rem] size-[22rem] rounded-full bg-saffron-soft/70 blur-3xl"
        aria-hidden="true"
      />
      <div className="pattern-dots pointer-events-none absolute right-8 top-24 hidden h-32 w-32 opacity-50 lg:block" aria-hidden="true" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-saffron/50 hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-12 pt-2 sm:px-8">
        {children}
      </main>
    </div>
  );
}
