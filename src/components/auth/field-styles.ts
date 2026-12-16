export const fieldBase =
  "h-12 w-full rounded-2xl border bg-cream/60 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:bg-white focus:ring-4";

export const fieldState = (hasError: boolean) =>
  hasError
    ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-100"
    : "border-line hover:border-line-strong focus:border-saffron focus:ring-saffron/10";

export const labelClass = "text-sm font-semibold text-ink";
