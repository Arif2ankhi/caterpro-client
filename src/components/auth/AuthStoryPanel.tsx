import type { ReactNode } from "react";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export interface AuthStoryPanelProps {
  badge: string;
  title: ReactNode;
  description: string;
  perks: string[];
  footnoteTitle: string;
  footnoteDescription: string;
}

export function AuthStoryPanel({
  badge,
  title,
  description,
  perks,
  footnoteTitle,
  footnoteDescription,
}: AuthStoryPanelProps) {
  return (
    <aside className="relative hidden overflow-hidden bg-night p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="pattern-dots-light absolute inset-0 opacity-50" aria-hidden="true" />
      <div
        className="absolute -right-24 -top-24 size-72 rounded-full bg-saffron/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 -left-20 size-64 rounded-full bg-saffron-light/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-saffron-light">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {badge}
        </span>
        <h2 className="mt-8 font-display text-4xl font-semibold leading-[1.08] tracking-tight">
          {title}
        </h2>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-stone-300">
          {description}
        </p>
        <ul className="mt-8 space-y-3.5">
          {perks.map((perk) => (
            <li key={perk} className="flex items-start gap-3 text-sm text-stone-200">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-saffron-light"
                aria-hidden="true"
              />
              {perk}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron/20 text-saffron-light">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">{footnoteTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-400">
              {footnoteDescription}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
