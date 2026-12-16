import Link from "next/link";
import { ChefHat } from "lucide-react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  className?: string;
}

export function BrandLogo({ variant = "dark", className = "" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="CaterPro home"
    >
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-saffron to-saffron-dark text-white shadow-[0_10px_22px_-10px_rgba(217,119,6,0.85)] transition-transform duration-300 group-hover:-rotate-6">
        <ChefHat className="size-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[1.45rem] font-semibold tracking-tight ${
            variant === "light" ? "text-white" : "text-ink"
          }`}
        >
          Cater<span className="text-saffron">Pro</span>
        </span>
        <span
          className={`mt-1 text-[0.6rem] font-bold uppercase tracking-[0.2em] ${
            variant === "light" ? "text-stone-400" : "text-ink-muted"
          }`}
        >
          Catering, with care
        </span>
      </span>
    </Link>
  );
}
