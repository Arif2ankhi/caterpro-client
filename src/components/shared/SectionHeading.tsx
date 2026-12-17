import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={`flex max-w-2xl flex-col ${
        centered ? "mx-auto items-center text-center" : "items-start text-left"
      } ${className}`}
    >
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-saffron-accent">
        <span className="h-px w-6 bg-saffron" aria-hidden="true" />
        {eyebrow}
        {centered ? <span className="h-px w-6 bg-saffron" aria-hidden="true" /> : null}
      </span>
      <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-ink-soft">{description}</p>
      ) : null}
    </div>
  );
}
