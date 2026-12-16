import { Landmark, TrendingUp, Film, MessagesSquare, Newspaper, type LucideIcon } from "lucide-react";

export const CATEGORY_SLUGS = ["politics", "economics", "documentary", "analysis", "other"] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type Category = {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tagline: string;
  icon: LucideIcon;
  /** Text color for the category label. */
  text: string;
  /** Soft tinted background. */
  bg: string;
  /** Soft border in the category hue. */
  border: string;
  /** Solid dot / marker. */
  dot: string;
  /** Solid fill used by charts. */
  bar: string;
  /** Gradient used by icon tiles. */
  gradient: string;
  /** Soft gradient panel. */
  soft: string;
  /** Pill (badge) treatment. */
  badge: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "politics",
    name: "Politics",
    shortName: "Politics",
    tagline: "Power, policy and public life",
    icon: Landmark,
    text: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    border: "border-blue-200/70 dark:border-blue-400/20",
    dot: "bg-blue-500",
    bar: "bg-blue-500",
    gradient: "from-blue-500 to-indigo-600",
    soft: "from-blue-50 to-indigo-50 dark:from-blue-500/10 dark:to-indigo-500/10",
    badge:
      "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200/70 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20",
  },
  {
    slug: "economics",
    name: "Economics",
    shortName: "Economics",
    tagline: "Markets, trade and the global economy",
    icon: TrendingUp,
    text: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    border: "border-emerald-200/70 dark:border-emerald-400/20",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    gradient: "from-emerald-500 to-teal-600",
    soft: "from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10",
    badge:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  },
  {
    slug: "documentary",
    name: "Documentary",
    shortName: "Docs",
    tagline: "Long-form stories and investigations",
    icon: Film,
    text: "text-violet-700 dark:text-violet-300",
    bg: "bg-violet-50 dark:bg-violet-500/10",
    border: "border-violet-200/70 dark:border-violet-400/20",
    dot: "bg-violet-500",
    bar: "bg-violet-500",
    gradient: "from-violet-500 to-fuchsia-600",
    soft: "from-violet-50 to-fuchsia-50 dark:from-violet-500/10 dark:to-fuchsia-500/10",
    badge:
      "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20",
  },
  {
    slug: "analysis",
    name: "Politics Analyst",
    shortName: "Analysis",
    tagline: "Opinion, analysis and expert takes",
    icon: MessagesSquare,
    text: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    border: "border-amber-200/70 dark:border-amber-400/20",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    gradient: "from-amber-500 to-orange-600",
    soft: "from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10",
    badge:
      "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  },
  {
    slug: "other",
    name: "Other",
    shortName: "Other",
    tagline: "Everything else worth reading",
    icon: Newspaper,
    text: "text-cyan-700 dark:text-cyan-300",
    bg: "bg-cyan-50 dark:bg-cyan-500/10",
    border: "border-cyan-200/70 dark:border-cyan-400/20",
    dot: "bg-cyan-500",
    bar: "bg-cyan-500",
    gradient: "from-cyan-500 to-sky-600",
    soft: "from-cyan-50 to-sky-50 dark:from-cyan-500/10 dark:to-sky-500/10",
    badge:
      "bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-200/70 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-400/20",
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((category) => [category.slug, category])) as Record<
  CategorySlug,
  Category
>;

export function getCategory(slug: string): Category {
  return CATEGORY_MAP[slug as CategorySlug] ?? CATEGORY_MAP.other;
}

export function isCategorySlug(value: string | undefined | null): value is CategorySlug {
  return !!value && CATEGORY_SLUGS.includes(value as CategorySlug);
}
