"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useToast } from "./ToastProvider";

interface ThemeToggleProps {
  className?: string;
  tone?: "surface" | "ghost";
  withToast?: boolean;
}

export function ThemeToggle({
  className = "",
  tone = "surface",
  withToast = true,
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const isDark = theme === "dark";

  function handleToggle() {
    const next = isDark ? "light" : "dark";
    toggleTheme();
    if (withToast) {
      toast({
        variant: "info",
        title: next === "dark" ? "Dark mode enabled" : "Light mode enabled",
        description:
          next === "dark"
            ? "Cozy evening colours are now active and saved."
            : "Back to the warm, bright CaterPro look.",
        duration: 2400,
      });
    }
  }

  const toneClasses =
    tone === "ghost"
      ? "text-ink-soft hover:bg-cream hover:text-ink"
      : "border border-line bg-surface/70 text-ink-soft hover:border-saffron/50 hover:text-saffron-accent";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full backdrop-blur transition ${toneClasses} ${className}`}
    >
      <Sun className="hidden size-[1.15rem] dark:block" aria-hidden="true" />
      <Moon className="size-[1.15rem] dark:hidden" aria-hidden="true" />
    </button>
  );
}
