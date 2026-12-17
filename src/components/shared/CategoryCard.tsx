import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Cake,
  Heart,
  TreePine,
  UsersRound,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { slugifyCategory, type CategoryView } from "@/lib/categories";

const categoryIcons: Record<string, LucideIcon> = {
  wedding: Heart,
  corporate: Briefcase,
  birthday: Cake,
  outdoor: TreePine,
  "family-gathering": UsersRound,
};

interface CategoryCardProps {
  category: CategoryView;
  href: string;
  active?: boolean;
}

export function CategoryCard({ category, href, active = false }: CategoryCardProps) {
  const Icon = categoryIcons[slugifyCategory(category.name)] ?? UtensilsCrossed;

  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`group relative flex min-h-[17rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-night p-5 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-warm-lg ${
        active ? "ring-2 ring-saffron ring-offset-2 ring-offset-cream" : ""
      }`}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(28,25,23,0.08) 0%, rgba(28,25,23,0.38) 45%, rgba(28,25,23,0.92) 100%), url(${category.image})`,
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        <span className="grid size-10 place-items-center rounded-2xl border border-white/15 bg-white/15 text-saffron-light backdrop-blur-sm">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span
          className={`grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm transition duration-300 group-hover:bg-saffron group-hover:text-white ${
            active ? "bg-saffron text-white opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="relative">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-saffron-light">
          Catering service
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold">{category.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-stone-300">{category.description}</p>
      </div>
    </Link>
  );
}
